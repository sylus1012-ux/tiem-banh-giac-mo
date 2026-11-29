import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Link2,
  Music,
  Pause,
  Play,
  Plus,
  Shuffle,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { bakeryAudio } from '../utils/helpers';
import {
  addYoutubeHauntedTrack,
  getAllHauntedMusicTracks,
  HAUNTED_MUSIC_SYNC_EVENT,
  pickRandomHauntedTrack,
  readHauntedMusicPrefs,
  removeYoutubeHauntedTrack,
  writeHauntedMusicPrefs,
  type HauntedMusicTrack,
} from '../utils/hauntedMusic';

interface HauntedMusicArchiveBarProps {
  /** Changing this key (e.g., entering a feature or switching horror sub-feature) triggers a new random track */
  featureAccessKey: string;
  /** Optional subtitle context label */
  contextLabel?: string;
}

const HAUNTED_BGM_ENABLED_KEY = 'tbgm_horror_haunted_bgm_on_v1';

export const HauntedMusicArchiveBar: React.FC<HauntedMusicArchiveBarProps> = ({
  featureAccessKey,
  contextLabel = 'Góc Kinh Dị',
}) => {
  const { pushToast } = useBakery();

  const [tracks, setTracks] = useState<HauntedMusicTrack[]>(() => getAllHauntedMusicTracks());
  const [autoRandomOnAccess, setAutoRandomOnAccess] = useState<boolean>(
    () => readHauntedMusicPrefs().autoRandomOnEnter
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(HAUNTED_BGM_ENABLED_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });

  const [currentTrack, setCurrentTrack] = useState<HauntedMusicTrack>(() =>
    pickRandomHauntedTrack(getAllHauntedMusicTracks())
  );
  const [archiveOpen, setArchiveOpen] = useState<boolean>(false);
  const [youtubeUrlInput, setYoutubeUrlInput] = useState<string>('');
  const [youtubeTitleInput, setYoutubeTitleInput] = useState<string>('');
  const [urlError, setUrlError] = useState<string>('');

  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const lastAccessKeyRef = useRef<string>(featureAccessKey);
  const currentTrackRef = useRef<HauntedMusicTrack>(currentTrack);
  currentTrackRef.current = currentTrack;

  useEffect(() => {
    writeHauntedMusicPrefs({ autoRandomOnEnter: autoRandomOnAccess });
  }, [autoRandomOnAccess]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HAUNTED_BGM_ENABLED_KEY, isPlaying ? '1' : '0');
    } catch {
      // Ignore
    }
  }, [isPlaying]);

  // Sync custom YouTube tracks across components & tabs
  useEffect(() => {
    const syncTracks = () => {
      const next = getAllHauntedMusicTracks();
      setTracks(next);
      setCurrentTrack((prev) => next.find((t) => t.id === prev.id) || pickRandomHauntedTrack(next));
    };
    window.addEventListener(HAUNTED_MUSIC_SYNC_EVENT, syncTracks);
    window.addEventListener('storage', syncTracks);
    return () => {
      window.removeEventListener(HAUNTED_MUSIC_SYNC_EVENT, syncTracks);
      window.removeEventListener('storage', syncTracks);
    };
  }, []);

  const rollRandomTrack = useCallback(
    (showNotice = false) => {
      const pool = getAllHauntedMusicTracks();
      setTracks(pool);
      const picked = pickRandomHauntedTrack(pool, currentTrackRef.current?.id);
      setCurrentTrack(picked);
      if (showNotice) {
        pushToast(`🎼 Đã chuyển ngẫu nhiên sang: ${picked.emoji} ${picked.title}`, 'sparkle');
      }
      return picked;
    },
    [pushToast]
  );

  // Randomize track whenever user accesses a different horror feature / section
  useEffect(() => {
    if (lastAccessKeyRef.current === featureAccessKey) return;
    lastAccessKeyRef.current = featureAccessKey;
    if (autoRandomOnAccess) {
      rollRandomTrack(false);
    }
  }, [featureAccessKey, autoRandomOnAccess, rollRandomTrack]);

  // Play / stop WebAudio synth when active track is built-in; always cleanup on unmount
  useEffect(() => {
    if (!isPlaying || currentTrack.source !== 'builtin') {
      bakeryAudio.stopHauntedMelody();
      return;
    }

    bakeryAudio.startHauntedMelody(currentTrack.synthStyle || 'circus-waltz');

    const unlockOnGesture = () => {
      void bakeryAudio.unlock().then((ok) => {
        if (ok && currentTrackRef.current.source === 'builtin') {
          bakeryAudio.startHauntedMelody(currentTrackRef.current.synthStyle || 'circus-waltz');
        }
      });
    };

    window.addEventListener('pointerdown', unlockOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      bakeryAudio.stopHauntedMelody();
    };
  }, [isPlaying, currentTrack.id, currentTrack.source, currentTrack.synthStyle]);

  useEffect(() => {
    return () => {
      bakeryAudio.stopHauntedMelody();
    };
  }, []);

  // Listen for YouTube track ending so it automatically advances to another random haunted track
  useEffect(() => {
    if (!isPlaying || currentTrack.source !== 'youtube' || !currentTrack.youtubeId) return;

    const sendListen = () => {
      try {
        const win = ytIframeRef.current?.contentWindow;
        if (!win) return;
        win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
      } catch {
        // Ignore cross-origin frame message errors
      }
    };

    const onMessage = (event: MessageEvent) => {
      const origin = typeof event.origin === 'string' ? event.origin : '';
      const fromYoutube = origin.includes('youtube.com') || origin.includes('youtube-nocookie.com');
      if (!fromYoutube) return;

      let payload: Record<string, unknown> | null = null;
      if (typeof event.data === 'string') {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && typeof parsed === 'object') payload = parsed as Record<string, unknown>;
        } catch {
          return;
        }
      } else if (event.data && typeof event.data === 'object') {
        payload = event.data as Record<string, unknown>;
      }
      if (!payload) return;

      const info = payload.info;
      let playerState: number | null = null;
      if (payload.event === 'onStateChange' && typeof info === 'number') {
        playerState = info;
      } else if (
        payload.event === 'infoDelivery' &&
        info &&
        typeof info === 'object' &&
        typeof (info as Record<string, unknown>).playerState === 'number'
      ) {
        playerState = (info as Record<string, unknown>).playerState as number;
      }

      if (playerState === 0) {
        rollRandomTrack(false);
      }
    };

    window.addEventListener('message', onMessage);
    const timer = window.setInterval(sendListen, 900);
    return () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(timer);
    };
  }, [isPlaying, currentTrack.id, currentTrack.source, currentTrack.youtubeId, rollRandomTrack]);

  const ytOriginParam = useMemo(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      return `&origin=${encodeURIComponent(window.location.origin)}`;
    }
    return '';
  }, []);

  const youtubeEmbedSrc = useMemo(() => {
    if (currentTrack.source !== 'youtube' || !currentTrack.youtubeId) return '';
    return `https://www.youtube.com/embed/${currentTrack.youtubeId}?autoplay=1&playsinline=1&enablejsapi=1&rel=0${ytOriginParam}`;
  }, [currentTrack.source, currentTrack.youtubeId, ytOriginParam]);

  const handleAddYoutubeTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError('');
    const res = addYoutubeHauntedTrack(youtubeUrlInput, youtubeTitleInput);
    if (!res.ok) {
      setUrlError(res.message);
      return;
    }
    const nextAll = getAllHauntedMusicTracks();
    setTracks(nextAll);
    setCurrentTrack(res.track);
    setIsPlaying(true);
    setYoutubeUrlInput('');
    setYoutubeTitleInput('');
    pushToast(`🎬 Đã thêm "${res.track.title}" vào Kho Nhạc Ma Ám & phát ngay!`, 'sparkle');
  };

  const handleDeleteYoutubeTrack = (track: HauntedMusicTrack) => {
    removeYoutubeHauntedTrack(track.id);
    const nextAll = getAllHauntedMusicTracks();
    setTracks(nextAll);
    if (currentTrack.id === track.id) {
      setCurrentTrack(pickRandomHauntedTrack(nextAll));
    }
    pushToast(`🗑️ Đã xoá "${track.title}" khỏi Kho Nhạc Ma Ám.`, 'info');
  };

  const customYoutubeCount = tracks.filter((t) => t.source === 'youtube').length;

  return (
    <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-2xl bg-rose-950/85 border-2 border-amber-400/60 flex items-center justify-center text-2xl shrink-0">
            {currentTrack.emoji}
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-200 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <Music className="w-3.5 h-3.5 shrink-0" />
                <span>Kho Nhạc Ma Ám · {contextLabel}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentTrack.source === 'youtube' ? 'YouTube' : 'Nhạc Nền Cổ Điển'}</span>
              <span aria-hidden="true">·</span>
              <span>{isPlaying ? 'Đang phát' : 'Tạm dừng'}</span>
            </div>
            <div className="font-display font-bold text-sm sm:text-base text-white truncate">
              {currentTrack.title}
            </div>
            <div className="text-[11px] font-semibold text-white/80 truncate">
              {currentTrack.artist} · {currentTrack.mood} · Tổng {tracks.length} bản nhạc ({customYoutubeCount} link YouTube)
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !isPlaying;
              setIsPlaying(next);
              if (next) {
                void bakeryAudio.unlock();
              }
            }}
            className={`min-h-[40px] px-4 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              isPlaying
                ? 'bg-rose-800/90 border-amber-400 text-white hover:bg-rose-700'
                : 'bg-black/60 border-amber-500/50 text-white hover:bg-rose-950/75'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Tạm Dừng Nhạc' : 'Phát Nhạc Ma Ám'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void bakeryAudio.unlock();
              rollRandomTrack(true);
              setIsPlaying(true);
            }}
            className="min-h-[40px] px-3.5 rounded-full bg-purple-900/80 hover:bg-purple-800 border-2 border-purple-400/65 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 text-white transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Random Nhạc</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRandomOnAccess((v) => !v)}
            className={`min-h-[40px] px-3 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              autoRandomOnAccess
                ? 'bg-emerald-900/80 border-emerald-400/70 text-white'
                : 'bg-black/55 border-amber-500/40 text-white/90'
            }`}
            title="Tự động chọn ngẫu nhiên một bản nhạc mới mỗi khi anh truy cập hoặc chuyển tính năng"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Auto Random: {autoRandomOnAccess ? 'BẬT' : 'TẮT'}</span>
          </button>

          <button
            type="button"
            onClick={() => setArchiveOpen((v) => !v)}
            className={`min-h-[40px] px-3.5 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              archiveOpen
                ? 'bg-amber-800/85 border-amber-400 text-white'
                : 'bg-black/60 border-amber-500/50 text-white hover:bg-amber-950/75'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Kho Nhạc &amp; Gắn YouTube ({tracks.length})</span>
            {archiveOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Active YouTube Embedded Player when a YouTube track is selected & playing */}
      {isPlaying && currentTrack.source === 'youtube' && youtubeEmbedSrc && (
        <div className="p-2.5 rounded-2xl bg-black/65 border border-rose-500/45 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-200 px-1">
            <span>🎬 Đang phát nhạc nền YouTube: {currentTrack.title}</span>
            <span className="text-white/75">Tự động random bài tiếp theo khi kết thúc</span>
          </div>
          <div className="w-full h-44 sm:h-52 rounded-xl overflow-hidden bg-black border border-amber-500/35">
            <iframe
              ref={ytIframeRef}
              key={`${currentTrack.id}-${featureAccessKey}`}
              src={youtubeEmbedSrc}
              title={currentTrack.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Expandable Haunted Music Archive + Add YouTube Link Form */}
      {archiveOpen && (
        <div className="p-4 rounded-2xl bg-black/60 border-2 border-amber-500/40 space-y-4">
          {/* Add YouTube URL Form */}
          <form onSubmit={handleAddYoutubeTrack} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                <Link2 className="w-4 h-4" />
                <span>Gắn Link Nhạc YouTube Vào Kho Nhạc Ma Ám</span>
              </div>
              <span className="text-[11px] font-semibold text-white/75">
                Hỗ trợ link youtube.com/watch?v=..., youtu.be/..., shorts/...
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="url"
                value={youtubeUrlInput}
                onChange={(e) => {
                  setYoutubeUrlInput(e.target.value);
                  if (urlError) setUrlError('');
                }}
                placeholder="Dán link nhạc YouTube rùng rợn vào đây..."
                required
                className="sm:col-span-6 h-10 px-3.5 rounded-xl border border-amber-500/50 bg-black/70 text-xs font-semibold text-white"
              />
              <input
                type="text"
                value={youtubeTitleInput}
                onChange={(e) => setYoutubeTitleInput(e.target.value)}
                placeholder="Tên bài nhạc (tùy chọn)..."
                className="sm:col-span-4 h-10 px-3.5 rounded-xl border border-amber-500/50 bg-black/70 text-xs font-semibold text-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 h-10 px-4 rounded-xl bg-rose-800/90 hover:bg-rose-700 border-2 border-amber-400/70 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap text-white"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Link</span>
              </button>
            </div>

            {urlError && (
              <div className="p-2.5 rounded-xl bg-rose-950/85 border border-rose-400/70 text-xs font-bold text-rose-100">
                {urlError}
              </div>
            )}
          </form>

          {/* Track List */}
          <div className="space-y-2 pt-2 border-t border-amber-500/30">
            <div className="text-xs font-extrabold text-white">
              Danh sách nhạc trong Kho Nhạc Ma Ám ({tracks.length} bản):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {tracks.map((tr) => {
                const active = tr.id === currentTrack.id;
                return (
                  <div
                    key={tr.id}
                    className={`p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-rose-900/85 border-amber-400'
                        : 'bg-black/55 border-amber-500/35 hover:bg-rose-950/65'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        void bakeryAudio.unlock();
                        setCurrentTrack(tr);
                        setIsPlaying(true);
                      }}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span className="text-xl shrink-0">{tr.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-white truncate">
                          {active && isPlaying ? '♪ ' : ''}
                          {tr.title}
                        </div>
                        <div className="text-[11px] font-semibold text-white/75 truncate">
                          {tr.source === 'youtube' ? 'YouTube Link' : tr.mood}
                        </div>
                      </div>
                    </button>

                    {tr.source === 'youtube' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteYoutubeTrack(tr)}
                        aria-label={`Xoá ${tr.title}`}
                        className="w-8 h-8 rounded-xl bg-rose-950/85 hover:bg-rose-800 border border-rose-500/50 inline-flex items-center justify-center shrink-0 cursor-pointer text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
