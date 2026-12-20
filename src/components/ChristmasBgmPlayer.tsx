import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Music2,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHRISTMAS_MELODY_TRACKS,
  type ChristmasMelodyTrack,
} from '../data/christmasMusicData';
import { bakeryAudio } from '../utils/helpers';
import { useBakery } from '../context/BakeryContext';

const XMAS_BGM_PREFS_KEY = 'tbgm_christmas_bgm_prefs_v1';

interface ChristmasBgmPrefs {
  trackId: string;
  shuffle: boolean;
  volume: number;
  autoPlayOnVisit: boolean;
}

const DEFAULT_PREFS: ChristmasBgmPrefs = {
  trackId: CHRISTMAS_MELODY_TRACKS[0].id,
  shuffle: false,
  volume: 0.55,
  autoPlayOnVisit: false,
};

function readPrefs(): ChristmasBgmPrefs {
  try {
    const raw = window.localStorage.getItem(XMAS_BGM_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<ChristmasBgmPrefs>;
    const validTrack = CHRISTMAS_MELODY_TRACKS.some((t) => t.id === parsed.trackId)
      ? String(parsed.trackId)
      : DEFAULT_PREFS.trackId;
    const vol =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.max(0, Math.min(1, parsed.volume))
        : DEFAULT_PREFS.volume;
    return {
      trackId: validTrack,
      shuffle: Boolean(parsed.shuffle),
      volume: vol,
      autoPlayOnVisit: Boolean(parsed.autoPlayOnVisit),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writePrefs(prefs: ChristmasBgmPrefs): void {
  try {
    window.localStorage.setItem(XMAS_BGM_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function useChristmasBgmController(options?: { enableAutoVisitStart?: boolean }) {
  const { isPlayingMusic, togglePlayMusic } = useBakery();
  const [prefs, setPrefs] = useState<ChristmasBgmPrefs>(() => readPrefs());
  const [engineState, setEngineState] = useState(() => bakeryAudio.getChristmasBgmState());
  const autoAttemptedRef = useRef(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  useEffect(() => {
    bakeryAudio.setChristmasBgmVolume(prefs.volume);
  }, [prefs.volume]);

  useEffect(() => {
    const sync = () => {
      setEngineState(bakeryAudio.getChristmasBgmState());
    };
    sync();
    return bakeryAudio.onChristmasBgmChange(sync);
  }, []);

  const pickNextTrackId = useCallback((currentId: string, useShuffle: boolean): string => {
    if (CHRISTMAS_MELODY_TRACKS.length <= 1) return currentId;
    if (useShuffle) {
      const others = CHRISTMAS_MELODY_TRACKS.filter((t) => t.id !== currentId);
      const chosen = others[Math.floor(Math.random() * others.length)];
      return chosen ? chosen.id : CHRISTMAS_MELODY_TRACKS[0].id;
    }
    const idx = CHRISTMAS_MELODY_TRACKS.findIndex((t) => t.id === currentId);
    const nextIdx = idx >= 0 ? (idx + 1) % CHRISTMAS_MELODY_TRACKS.length : 0;
    return CHRISTMAS_MELODY_TRACKS[nextIdx].id;
  }, []);

  const startTrack = useCallback(
    (trackId: string) => {
      if (isPlayingMusic) {
        togglePlayMusic();
      }
      bakeryAudio.setChristmasBgmVolume(prefsRef.current.volume);
      const advance = () => {
        const nextId = pickNextTrackId(trackId, prefsRef.current.shuffle);
        setPrefs((prev) => {
          const updated = { ...prev, trackId: nextId };
          writePrefs(updated);
          return updated;
        });
        bakeryAudio.startChristmasBgm(nextId, () => {
          // Recursive loop advance handled via latest track
          const latest = prefsRef.current;
          const following = pickNextTrackId(nextId, latest.shuffle);
          setPrefs((prev) => {
            const updated = { ...prev, trackId: following };
            writePrefs(updated);
            return updated;
          });
          bakeryAudio.startChristmasBgm(following);
        });
      };
      bakeryAudio.startChristmasBgm(trackId, advance);
    },
    [isPlayingMusic, pickNextTrackId, togglePlayMusic]
  );

  // Optional auto-play when visiting Góc Giải Trí if user toggled autoPlayOnVisit
  useEffect(() => {
    if (!options?.enableAutoVisitStart || autoAttemptedRef.current) return;
    autoAttemptedRef.current = true;
    if (prefsRef.current.autoPlayOnVisit && !bakeryAudio.getChristmasBgmState().playing) {
      startTrack(prefsRef.current.trackId);
    }
  }, [options?.enableAutoVisitStart, startTrack]);

  const activeTrack: ChristmasMelodyTrack = useMemo(() => {
    const id = engineState.playing ? engineState.trackId : prefs.trackId;
    return (
      CHRISTMAS_MELODY_TRACKS.find((t) => t.id === id) || CHRISTMAS_MELODY_TRACKS[0]
    );
  }, [engineState.playing, engineState.trackId, prefs.trackId]);

  const togglePlay = useCallback(() => {
    if (bakeryAudio.getChristmasBgmState().playing) {
      bakeryAudio.stopChristmasBgm();
    } else {
      startTrack(prefs.trackId);
    }
  }, [prefs.trackId, startTrack]);

  const selectTrack = useCallback(
    (trackId: string) => {
      setPrefs((prev) => {
        const next = { ...prev, trackId };
        writePrefs(next);
        return next;
      });
      startTrack(trackId);
    },
    [startTrack]
  );

  const playNext = useCallback(() => {
    const nextId = pickNextTrackId(activeTrack.id, prefs.shuffle);
    selectTrack(nextId);
  }, [activeTrack.id, pickNextTrackId, prefs.shuffle, selectTrack]);

  const playPrev = useCallback(() => {
    const idx = CHRISTMAS_MELODY_TRACKS.findIndex((t) => t.id === activeTrack.id);
    const prevIdx =
      idx >= 0
        ? (idx - 1 + CHRISTMAS_MELODY_TRACKS.length) % CHRISTMAS_MELODY_TRACKS.length
        : 0;
    selectTrack(CHRISTMAS_MELODY_TRACKS[prevIdx].id);
  }, [activeTrack.id, selectTrack]);

  const toggleShuffle = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, shuffle: !prev.shuffle };
      writePrefs(next);
      return next;
    });
  }, []);

  const toggleAutoPlayOnVisit = useCallback(() => {
    setPrefs((prev) => {
      const next = { ...prev, autoPlayOnVisit: !prev.autoPlayOnVisit };
      writePrefs(next);
      return next;
    });
  }, []);

  const updateVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    bakeryAudio.setChristmasBgmVolume(clamped);
    setPrefs((prev) => {
      const next = { ...prev, volume: clamped };
      writePrefs(next);
      return next;
    });
  }, []);

  return {
    playing: engineState.playing,
    activeTrack,
    tracks: CHRISTMAS_MELODY_TRACKS,
    shuffle: prefs.shuffle,
    volume: prefs.volume,
    autoPlayOnVisit: prefs.autoPlayOnVisit,
    togglePlay,
    selectTrack,
    playNext,
    playPrev,
    toggleShuffle,
    toggleAutoPlayOnVisit,
    updateVolume,
    stop: () => bakeryAudio.stopChristmasBgm(),
  };
}

export const ChristmasBgmPlayerCard: React.FC<{
  enableAutoVisitStart?: boolean;
}> = ({ enableAutoVisitStart = true }) => {
  const {
    playing,
    activeTrack,
    tracks,
    shuffle,
    volume,
    autoPlayOnVisit,
    togglePlay,
    selectTrack,
    playNext,
    playPrev,
    toggleShuffle,
    toggleAutoPlayOnVisit,
    updateVolume,
  } = useChristmasBgmController({ enableAutoVisitStart });

  return (
    <section
      aria-label="Trình phát nhạc nền Giáng Sinh Góc Giải Trí"
      className="rounded-3xl border border-rose-200/90 dark:border-rose-800/70 bg-gradient-to-br from-rose-50/95 via-white/95 to-emerald-50/90 dark:from-slate-900/95 dark:via-rose-950/55 dark:to-emerald-950/45 p-4 sm:p-6 shadow-sm space-y-4"
    >
      {/* Top Row: Now Playing & Playback Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Tạm dừng nhạc nền Giáng Sinh' : 'Phát nhạc nền Giáng Sinh'}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95 shadow-sm text-white"
            style={{ backgroundColor: activeTrack.accentHex }}
          >
            {playing ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" />
            )}
          </button>

          <div className="min-w-0 space-y-1">
            <div className="text-[11px] font-bold tracking-wide text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 shrink-0" />
              <span>Nhạc Nền Giáng Sinh Khi Ghé Tiệm</span>
              <span aria-hidden="true">·</span>
              <span>{playing ? 'Đang phát' : 'Sẵn sàng'}</span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-slate-100 truncate">
              {activeTrack.code}. {activeTrack.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
              {activeTrack.subtitle} · {activeTrack.moodLabel} ·{' '}
              <span className="tabular-nums">{activeTrack.bpmLabel}</span>
            </p>
          </div>
        </div>

        {/* Transport & Preferences Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={playPrev}
            aria-label="Bài Giáng Sinh trước"
            className="min-w-[44px] h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 hover:border-rose-400 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            className="h-11 px-5 rounded-xl bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            {playing ? (
              <>
                <Pause className="w-4 h-4 shrink-0" />
                <span>Tạm Dừng</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 shrink-0" />
                <span>Bật Nhạc Noel</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={playNext}
            aria-label="Bài Giáng Sinh tiếp theo"
            className="min-w-[44px] h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 hover:border-rose-400 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleShuffle}
            aria-pressed={shuffle}
            title="Phát ngẫu nhiên giai điệu Giáng Sinh"
            className={`h-11 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              shuffle
                ? 'bg-rose-600 text-white border-transparent'
                : 'border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:border-rose-400'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>Ngẫu nhiên</span>
          </button>

          <button
            type="button"
            onClick={toggleAutoPlayOnVisit}
            aria-pressed={autoPlayOnVisit}
            title="Tự động bật nhạc Giáng Sinh mỗi khi ghé Góc Giải Trí"
            className={`h-11 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              autoPlayOnVisit
                ? 'bg-emerald-600 text-white border-transparent'
                : 'border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:border-emerald-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Tự phát khi ghé</span>
          </button>

          <div className="flex items-center gap-2 h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90">
            <button
              type="button"
              onClick={() => updateVolume(volume > 0 ? 0 : 0.55)}
              aria-label={volume === 0 ? 'Bật tiếng nhạc Noel' : 'Tắt tiếng nhạc Noel'}
              className="text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => updateVolume(Number(e.target.value))}
              aria-label="Âm lượng nhạc Giáng Sinh"
              className="w-20 sm:w-24 accent-rose-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 6 Sweet Christmas Melodies Track List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-rose-200/60 dark:border-rose-900/50">
        {tracks.map((track) => {
          const isCurrent = track.id === activeTrack.id;
          const isThisPlaying = isCurrent && playing;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                if (isThisPlaying) {
                  togglePlay();
                } else {
                  selectTrack(track.id);
                }
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                isCurrent
                  ? 'bg-white dark:bg-slate-800/95 border-rose-400 dark:border-rose-500 shadow-xs'
                  : 'bg-white/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-700/70 hover:bg-white dark:hover:bg-slate-800/80 hover:border-rose-300'
              }`}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                  {track.code}. {track.title}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  {track.moodLabel} · <span className="tabular-nums">{track.bpmLabel}</span>
                </div>
              </div>
              <span
                className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 text-white"
                style={{
                  backgroundColor: isThisPlaying ? track.accentHex : 'rgba(148,163,184,0.35)',
                  color: isThisPlaying ? '#ffffff' : undefined,
                }}
              >
                {isThisPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5 text-slate-700 dark:text-slate-200" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

/** Compact floating/inline mini-bar shown in sub-views whenever Christmas BGM is actively playing */
export const ChristmasBgmSubViewBar: React.FC = () => {
  const { playing, activeTrack, togglePlay, playNext, stop } = useChristmasBgmController({
    enableAutoVisitStart: false,
  });

  if (!playing) return null;

  return (
    <div className="mb-4 px-4 py-2.5 rounded-2xl border border-rose-200/90 dark:border-rose-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: activeTrack.accentHex }}
        >
          <Music2 className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
            Đang phát: {activeTrack.title}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {activeTrack.moodLabel} · <span className="tabular-nums">{activeTrack.bpmLabel}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={togglePlay}
          className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Pause className="w-3.5 h-3.5" />
          <span>Tạm dừng</span>
        </button>
        <button
          type="button"
          onClick={playNext}
          className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <SkipForward className="w-3.5 h-3.5" />
          <span>Đổi bài</span>
        </button>
        <button
          type="button"
          onClick={stop}
          className="h-9 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer whitespace-nowrap"
        >
          Tắt
        </button>
      </div>
    </div>
  );
};
