import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { useSweetMiniPlayer } from '../services/sweetMiniPlayer';

interface SweetMiniMusicBarProps {
  /** 'editor' = sleek horizontal bar inside CharacterEditorPage; 'panel' = compact section inside Máy Nghe Nhạc */
  variant?: 'editor' | 'panel';
}

export const SweetMiniMusicBar: React.FC<SweetMiniMusicBarProps> = ({ variant = 'editor' }) => {
  const {
    isPlaying,
    currentTrack,
    tracks,
    volume,
    play,
    togglePlay,
    nextTrack,
    prevTrack,
    setVolume,
  } = useSweetMiniPlayer();

  const [expanded, setExpanded] = useState(variant === 'panel');

  if (variant === 'panel') {
    return (
      <div className="mt-2.5 p-3 rounded-2xl bg-gradient-to-br from-rose-50/95 via-pink-50/90 to-amber-50/85 dark:from-rose-950/75 dark:via-pink-950/65 dark:to-purple-950/65 border border-pink-300/90 dark:border-pink-700/80 space-y-2.5 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 bg-white/90 dark:bg-black/35 border border-pink-200/80 dark:border-pink-700/60"
              aria-hidden="true"
            >
              {currentTrack.emoji}
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold text-[var(--tbgm-primary)] flex items-center gap-1">
                <Music2 className="w-3 h-3 shrink-0" />
                <span className="truncate">Trình Phát Mini · Nhạc Ngọt Ngào</span>
              </div>
              <div className="text-xs font-bold text-[var(--tbgm-text)] truncate">
                {currentTrack.title}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Thu gọn danh sách nhạc ngọt ngào' : 'Mở danh sách nhạc ngọt ngào'}
            className="w-7 h-7 rounded-xl border border-pink-200 dark:border-pink-700 bg-white/80 dark:bg-black/30 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Bản nhạc ngọt ngào trước"
              className="w-8 h-8 rounded-full border border-pink-200 dark:border-pink-700 bg-white/85 dark:bg-black/30 inline-flex items-center justify-center hover:bg-white cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Tạm dừng nhạc ngọt ngào' : 'Phát nhạc ngọt ngào'}
              className="w-9 h-9 rounded-full bakery-btn-primary inline-flex items-center justify-center cursor-pointer shadow-xs"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={nextTrack}
              aria-label="Bản nhạc ngọt ngào tiếp theo"
              className="w-8 h-8 rounded-full border border-pink-200 dark:border-pink-700 bg-white/85 dark:bg-black/30 inline-flex items-center justify-center hover:bg-white cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 w-28">
            <Volume2 className="w-3.5 h-3.5 text-[var(--tbgm-muted)] shrink-0" />
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Âm lượng trình phát nhạc ngọt ngào"
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>
        </div>

        {expanded && (
          <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-pink-200/70 dark:border-pink-800/60">
            {tracks.map((tr) => {
              const active = tr.id === currentTrack.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    if (active && isPlaying) {
                      togglePlay();
                    } else {
                      play(tr.id);
                    }
                  }}
                  className={`px-2 py-1.5 rounded-xl text-left text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 min-w-0 ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'bg-white/80 dark:bg-black/25 border-pink-200/80 dark:border-pink-800/70 text-[var(--tbgm-text)] hover:border-rose-400'
                  }`}
                >
                  <span className="shrink-0" aria-hidden="true">
                    {tr.emoji}
                  </span>
                  <span className="truncate">{tr.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 'editor' variant: compact pastel studio bar right inside CharacterEditorPage
  return (
    <div className="bakery-card rounded-3xl border border-pink-300/85 dark:border-pink-800/70 bg-gradient-to-r from-rose-50/90 via-pink-50/85 to-amber-50/80 dark:from-rose-950/45 dark:via-pink-950/35 dark:to-zinc-900/75 px-4 py-3 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-pink-200/90 dark:border-pink-700/70 bg-white/90 dark:bg-zinc-900 shadow-xs"
            aria-hidden="true"
          >
            {currentTrack.emoji}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Nhạc Nền Ngọt Ngào Khi Nướng Nhân Vật · {isPlaying ? 'Đang phát' : 'Đang tắt'}
              </span>
            </div>
            <div className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)] truncate">
              {currentTrack.title}
              <span className="font-sans font-normal text-xs text-[var(--tbgm-muted)] ml-1.5 hidden sm:inline">
                — {currentTrack.subtitle}
              </span>
            </div>
          </div>
        </div>

        {/* Controls (44px touch targets) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={prevTrack}
            aria-label="Bài nhạc ngọt ngào trước"
            className="w-10 h-10 rounded-full border border-pink-200 dark:border-pink-800 bg-white/85 dark:bg-zinc-900 hover:border-rose-400 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Tắt nhạc ngọt ngào' : 'Bật nhạc ngọt ngào'}
            className="min-h-[44px] px-4 rounded-full bakery-btn-primary text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-4 h-4 shrink-0" /> : <Play className="w-4 h-4 shrink-0" />}
            <span>{isPlaying ? 'Tắt nhạc' : 'Bật nhạc'}</span>
          </button>

          <button
            type="button"
            onClick={nextTrack}
            aria-label="Bài nhạc ngọt ngào tiếp theo"
            className="w-10 h-10 rounded-full border border-pink-200 dark:border-pink-800 bg-white/85 dark:bg-zinc-900 hover:border-rose-400 inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <div className="hidden md:flex items-center gap-1.5 w-24 pl-1">
            <Volume2 className="w-4 h-4 text-[var(--tbgm-muted)] shrink-0" />
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Âm lượng nhạc ngọt ngào"
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Ẩn danh sách 6 bản nhạc ngọt ngào' : 'Chọn trong 6 bản nhạc ngọt ngào'}
            className="min-h-[44px] px-3 rounded-2xl border border-pink-200 dark:border-pink-800 bg-white/85 dark:bg-zinc-900 hover:border-rose-400 text-xs font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span className="hidden sm:inline">6 bản nhạc</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable 6-track sweet selector + mobile volume */}
      {expanded && (
        <div className="pt-2.5 border-t border-pink-200/75 dark:border-pink-800/60 space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {tracks.map((tr) => {
              const active = tr.id === currentTrack.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    if (active && isPlaying) {
                      togglePlay();
                    } else {
                      play(tr.id);
                    }
                  }}
                  className={`min-h-[44px] px-2.5 py-2 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                      : 'bg-white/85 dark:bg-zinc-900/80 border-pink-200/80 dark:border-pink-800/70 text-[var(--tbgm-text)] hover:border-rose-400'
                  }`}
                >
                  <span className="text-base leading-none shrink-0" aria-hidden="true">
                    {tr.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate leading-tight">{tr.title}</div>
                    <div
                      className={`text-[10px] truncate mt-0.5 ${
                        active ? 'text-white/85' : 'text-[var(--tbgm-muted)]'
                      }`}
                    >
                      {active && isPlaying ? 'Đang phát ♪' : 'Chạm để nghe'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex md:hidden items-center gap-2 pt-0.5">
            <Volume2 className="w-4 h-4 text-[var(--tbgm-muted)] shrink-0" />
            <span className="text-xs font-semibold text-[var(--tbgm-muted)]">Âm lượng</span>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Âm lượng nhạc ngọt ngào"
              className="flex-1 accent-rose-500 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
