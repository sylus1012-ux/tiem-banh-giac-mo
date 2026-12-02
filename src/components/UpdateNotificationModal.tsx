import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import {
  APP_RELEASE_HISTORY,
  CURRENT_RELEASE_VERSION,
  type AppReleaseNote,
} from '../data/releaseHistory';
import { triggerSparkleMagicBurst } from '../utils/confetti';
import { bakeryAudio } from '../utils/helpers';
import {
  applyUpdateReloadNow,
  getPlatformSeenReleaseKey,
  getPwaUpdateStatus,
  JUST_UPDATED_FORCE_KEY,
  OPEN_UPDATE_NOTICE_EVENT,
  subscribePwaUpdateStatus,
  type UpdateNoticeDetail,
} from '../utils/pwaUpdate';

const UPDATE_BG_IMAGE = '/assets/aistudio/d6977f80a214db48109aabce99e004ff_76c9fd84.jpg';

interface CuteUpdateEffectPreset {
  id: string;
  name: string;
  emojis: string[];
  accentBg: string;
  borderColor: string;
  glowShadow: string;
  motionClass: string;
}

const CUTE_UPDATE_EFFECTS: CuteUpdateEffectPreset[] = [
  {
    id: 'pixel-hearts',
    name: 'Trái Tim Pixel Ngọt Ngào',
    emojis: ['💖', '💗', '💓', '🍓', '🎀', '✨'],
    accentBg: 'bg-pink-200/80',
    borderColor: 'border-pink-400',
    glowShadow: '0 0 36px rgba(244, 114, 182, 0.55)',
    motionClass: 'animate-bounce',
  },
  {
    id: 'sakura-dream',
    name: 'Mưa Hoa Anh Đào & Bướm Xinh',
    emojis: ['🌸', '🦋', '🍡', '🌺', '💕', '✨'],
    accentBg: 'bg-rose-200/80',
    borderColor: 'border-rose-400',
    glowShadow: '0 0 36px rgba(251, 113, 133, 0.52)',
    motionClass: 'animate-pulse',
  },
  {
    id: 'starlight-sugar',
    name: 'Bầu Trời Sao Kẹo Đường',
    emojis: ['⭐', '🌟', '💫', '🍭', '🍬', '✨'],
    accentBg: 'bg-amber-200/80',
    borderColor: 'border-amber-400',
    glowShadow: '0 0 36px rgba(251, 191, 36, 0.52)',
    motionClass: 'animate-bounce',
  },
  {
    id: 'macaron-party',
    name: 'Tiệc Bánh Macaron Kem Dâu',
    emojis: ['🧁', '🍰', '🍓', '🍩', '🍯', '🎀'],
    accentBg: 'bg-fuchsia-200/80',
    borderColor: 'border-fuchsia-400',
    glowShadow: '0 0 36px rgba(232, 121, 249, 0.5)',
    motionClass: 'animate-pulse',
  },
  {
    id: 'cloud-rainbow',
    name: 'Mây Bông Cầu Vồng Lấp Lánh',
    emojis: ['☁️', '🌈', '🫧', '💎', '✨', '🌸'],
    accentBg: 'bg-sky-200/80',
    borderColor: 'border-sky-400',
    glowShadow: '0 0 36px rgba(56, 189, 248, 0.52)',
    motionClass: 'animate-bounce',
  },
  {
    id: 'bunny-kitty',
    name: 'Đôi Bạn Thỏ Mèo Đáng Yêu',
    emojis: ['🐰', '🐱', '🎀', '🍄', '🍓', '🌼'],
    accentBg: 'bg-purple-200/80',
    borderColor: 'border-purple-400',
    glowShadow: '0 0 36px rgba(192, 132, 252, 0.52)',
    motionClass: 'animate-pulse',
  },
];

interface FloatingSticker {
  id: number;
  emoji: string;
  leftPct: number;
  topPct: number;
  sizePx: number;
  delayMs: number;
  durationSec: number;
}

function pickRandomEffect(excludeId?: string): CuteUpdateEffectPreset {
  const pool =
    excludeId && CUTE_UPDATE_EFFECTS.length > 1
      ? CUTE_UPDATE_EFFECTS.filter((e) => e.id !== excludeId)
      : CUTE_UPDATE_EFFECTS;
  return pool[Math.floor(Math.random() * pool.length)] || CUTE_UPDATE_EFFECTS[0];
}

function generateFloatingStickers(preset: CuteUpdateEffectPreset): FloatingSticker[] {
  const spots = [
    { leftPct: 6, topPct: 8 },
    { leftPct: 88, topPct: 10 },
    { leftPct: 12, topPct: 32 },
    { leftPct: 91, topPct: 36 },
    { leftPct: 5, topPct: 62 },
    { leftPct: 90, topPct: 68 },
    { leftPct: 14, topPct: 86 },
    { leftPct: 85, topPct: 88 },
    { leftPct: 48, topPct: 5 },
    { leftPct: 52, topPct: 92 },
  ];
  return spots.map((pos, idx) => ({
    id: idx,
    emoji: preset.emojis[idx % preset.emojis.length],
    leftPct: pos.leftPct,
    topPct: pos.topPct,
    sizePx: 16 + ((idx * 3) % 8),
    delayMs: idx * 140,
    durationSec: 2.2 + (idx % 4) * 0.45,
  }));
}

export const UpdateNotificationModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'update-available' | 'just-updated' | 'history'>('just-updated');
  const [targetVersion, setTargetVersion] = useState<string>('');
  const [releaseVersion, setReleaseVersion] = useState<string>(CURRENT_RELEASE_VERSION);
  const [releases, setReleases] = useState<AppReleaseNote[]>(APP_RELEASE_HISTORY);
  const [buildVersion, setBuildVersion] = useState<string | null>(null);
  const [effect, setEffect] = useState<CuteUpdateEffectPreset>(() => pickRandomEffect());
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(() => bakeryAudio.isUnlocked());
  const [expandedOlder, setExpandedOlder] = useState<Record<string, boolean>>({});
  const effectBurstSeqRef = useRef(0);

  const floatingStickers = useMemo(() => generateFloatingStickers(effect), [effect]);

  const fireCuteEffectsAndMusic = useCallback(
    (playBgm: boolean, randomizeEffect = true) => {
      if (randomizeEffect) {
        setEffect((prev) => pickRandomEffect(prev.id));
      }
      effectBurstSeqRef.current += 1;
      triggerSparkleMagicBurst({
        intensity: 'grand',
        origin: { x: 0.5, y: 0.35 },
      });
      if (playBgm) {
        bakeryAudio.setVolume(0.75);
        bakeryAudio.playUpdateArrivalChime();
        bakeryAudio.startUpdateNoticeBgm(true);
      }
    },
    []
  );

  const openNoticeModal = useCallback(
    (detail: UpdateNoticeDetail) => {
      const nextReleases =
        Array.isArray(detail.releases) && detail.releases.length > 0
          ? detail.releases
          : APP_RELEASE_HISTORY;
      const nextReleaseVersion =
        detail.releaseVersion || nextReleases[0]?.version || CURRENT_RELEASE_VERSION;

      setMode(detail.mode);
      setTargetVersion(detail.targetVersion || '');
      setReleaseVersion(nextReleaseVersion);
      setReleases(nextReleases);
      setBuildVersion(detail.buildVersion || getPwaUpdateStatus().appVersion);
      // Expand first 2 versions by default so multiple updates are immediately detailed
      const initialExpanded: Record<string, boolean> = {};
      nextReleases.forEach((rel, idx) => {
        initialExpanded[rel.version] = idx < 2;
      });
      setExpandedOlder(initialExpanded);
      setMusicEnabled(true);
      setOpen(true);
      fireCuteEffectsAndMusic(true, true);
    },
    [fireCuteEffectsAndMusic]
  );

  // Track WebAudio unlock status so mobile browsers unlock on first touch
  useEffect(() => {
    return bakeryAudio.onUnlockChange((unlocked) => {
      setAudioUnlocked(unlocked);
    });
  }, []);

  // Automatically surface update notification once per newly arrived release version
  // Independently tracked for Web Browser vs Installed App (PWA standalone)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const timer = window.setTimeout(() => {
      let forcedAfterReload = false;
      try {
        forcedAfterReload = window.sessionStorage.getItem(JUST_UPDATED_FORCE_KEY) === '1';
        if (forcedAfterReload) {
          window.sessionStorage.removeItem(JUST_UPDATED_FORCE_KEY);
        }
      } catch {
        forcedAfterReload = false;
      }

      let seenVersion = '';
      try {
        seenVersion = window.localStorage.getItem(getPlatformSeenReleaseKey()) || '';
      } catch {
        seenVersion = '';
      }

      const pwa = getPwaUpdateStatus();
      if (forcedAfterReload || pwa.updateAvailable || seenVersion !== CURRENT_RELEASE_VERSION) {
        openNoticeModal({
          mode: pwa.updateAvailable ? 'update-available' : 'just-updated',
          targetVersion: pwa.pendingTargetVersion || undefined,
          releaseVersion: pwa.updateAvailable ? pwa.latestReleaseVersion : CURRENT_RELEASE_VERSION,
          releases: pwa.updateAvailable ? pwa.latestReleases : APP_RELEASE_HISTORY,
          buildVersion: pwa.appVersion,
        });
      }
    }, 550);

    return () => window.clearTimeout(timer);
  }, [openNoticeModal]);

  // Listen for live update detection from pwaUpdate.ts or manual "Xem Chi Tiết Cập Nhật" triggers
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent<UpdateNoticeDetail>).detail;
      if (!detail) return;
      openNoticeModal(detail);
    };
    window.addEventListener(OPEN_UPDATE_NOTICE_EVENT, handleEvent as EventListener);
    return () => {
      window.removeEventListener(OPEN_UPDATE_NOTICE_EVENT, handleEvent as EventListener);
    };
  }, [openNoticeModal]);

  // Keep server release info fresh while modal is open
  useEffect(() => {
    if (!open) return;
    return subscribePwaUpdateStatus((next) => {
      if (next.appVersion) setBuildVersion(next.appVersion);
      if (mode === 'update-available' && next.latestReleases.length > 0) {
        setReleases(next.latestReleases);
        setReleaseVersion(next.latestReleaseVersion);
      }
    });
  }, [open, mode]);

  // Ensure BGM always stops when modal closes/unmounts
  useEffect(() => {
    if (!open) {
      bakeryAudio.stopUpdateNoticeBgm();
      return;
    }
    return () => {
      bakeryAudio.stopUpdateNoticeBgm();
    };
  }, [open]);

  const handleClose = () => {
    bakeryAudio.stopUpdateNoticeBgm();
    if (mode !== 'update-available') {
      try {
        window.localStorage.setItem(getPlatformSeenReleaseKey(), CURRENT_RELEASE_VERSION);
      } catch {
        // Ignore storage restrictions
      }
    }
    setOpen(false);
  };

  const handleToggleMusic = () => {
    void bakeryAudio.unlock();
    if (musicEnabled) {
      bakeryAudio.stopUpdateNoticeBgm();
      setMusicEnabled(false);
    } else {
      bakeryAudio.setVolume(0.75);
      bakeryAudio.startUpdateNoticeBgm(true);
      setMusicEnabled(true);
    }
  };

  const handleRerollEffect = () => {
    void bakeryAudio.unlock();
    fireCuteEffectsAndMusic(musicEnabled, true);
  };

  const handleApplyUpdateNow = () => {
    void bakeryAudio.unlock();
    bakeryAudio.playUpdateArrivalChime();
    bakeryAudio.stopUpdateNoticeBgm();
    applyUpdateReloadNow(targetVersion);
  };

  const handleUnlockInteraction = () => {
    if (!audioUnlocked && musicEnabled) {
      void bakeryAudio.unlock().then((ok) => {
        if (ok && musicEnabled && !bakeryAudio.isUpdateNoticeBgmPlaying()) {
          bakeryAudio.startUpdateNoticeBgm(false);
        }
      });
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-notice-modal-title"
      onClick={handleUnlockInteraction}
    >
      <div
        className={`relative w-full max-w-xl max-h-[90dvh] rounded-3xl overflow-hidden border-[3px] ${effect.borderColor} flex flex-col select-text`}
        style={{
          backgroundImage: `url('${UPDATE_BG_IMAGE}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          boxShadow: effect.glowShadow,
        }}
      >
        {/* Soft translucent frosted veil so the cute Pixel chat.exe artwork stays crisp & vibrant while pure black text pops clearly */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/62 via-pink-50/68 to-white/74 backdrop-blur-[1.5px] pointer-events-none"
        />

        {/* Randomized floating cute pastel stickers layer */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden select-none z-[1]"
        >
          {floatingStickers.map((sticker) => (
            <span
              key={`${effect.id}-${sticker.id}`}
              className={`absolute ${effect.motionClass} drop-shadow-sm`}
              style={{
                left: `${sticker.leftPct}%`,
                top: `${sticker.topPct}%`,
                fontSize: `${sticker.sizePx}px`,
                animationDelay: `${sticker.delayMs}ms`,
                animationDuration: `${sticker.durationSec}s`,
              }}
            >
              {sticker.emoji}
            </span>
          ))}
        </div>

        {/* Sticky Header */}
        <div className="relative z-10 px-4 sm:px-5 pt-4 pb-3 border-b border-black/15 bg-white/55 backdrop-blur-sm flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border border-black/25 ${effect.accentBg} text-black`}
              >
                <Sparkles className="w-3 h-3 text-black shrink-0" />
                <span>
                  {mode === 'update-available'
                    ? 'CÓ BẢN CẬP NHẬT MỚI'
                    : mode === 'just-updated'
                      ? 'ĐÃ CẬP NHẬT BẢN MỚI'
                      : 'NHẬT KÝ PHIÊN BẢN'}
                </span>
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-extrabold bg-white/90 border border-black/25 text-black">
                {releaseVersion}
              </span>
              {buildVersion && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/75 border border-black/20 text-black">
                  Build: {buildVersion.slice(0, 14)}
                </span>
              )}
            </div>

            <h2
              id="update-notice-modal-title"
              className="font-display font-extrabold text-base sm:text-lg text-black leading-snug [text-shadow:0_1px_0_rgba(255,255,255,0.95)]"
            >
              {mode === 'update-available'
                ? `Phiên bản mới ${releaseVersion} đã sẵn sàng cho Web & App!`
                : `Tiệm Bánh Giấc Mơ · Chi Tiết Cập Nhật (${releaseVersion})`}
            </h2>
            <p className="text-[11px] font-bold text-black mt-0.5 [text-shadow:0_1px_0_rgba(255,255,255,0.92)]">
              Hiệu ứng đang chạy: {effect.emojis[0]} {effect.name}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center bg-white/85 hover:bg-pink-100 border border-black/25 text-black cursor-pointer shrink-0"
            aria-label="Đóng thông báo cập nhật"
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {/* Cute Audio & Random Effect Quick Toolbar */}
        <div className="relative z-10 px-4 sm:px-5 py-2 border-b border-black/15 bg-white/45 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMusic}
              className="h-8 px-3 rounded-full text-[11px] font-extrabold bg-white/88 hover:bg-white border border-black/25 text-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              {musicEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-black" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-black" />
              )}
              <span>
                {musicEnabled
                  ? audioUnlocked
                    ? 'Nhạc Nền: Đang Phát'
                    : 'Chạm Bật Nhạc Nền'
                  : 'Nhạc Nền: Đã Tắt'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRerollEffect}
              className="h-8 px-3 rounded-full text-[11px] font-extrabold bg-pink-200/90 hover:bg-pink-300/90 border border-black/25 text-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-black" />
              <span>Đổi Hiệu Ứng Ngọt Ngào</span>
            </button>
          </div>

          <span className="text-[11px] font-bold text-black [text-shadow:0_1px_0_rgba(255,255,255,0.9)]">
            {releases.length} lần cập nhật
          </span>
        </div>

        {/* Scrollable Detailed Release History List (Black Text, Clean & Flat over Background) */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3">
          {releases.map((rel, index) => {
            const isLatest = index === 0;
            const isExpanded = expandedOlder[rel.version] ?? isLatest;

            return (
              <div
                key={rel.version}
                className={`rounded-2xl border ${
                  isLatest
                    ? 'border-black/30 bg-white/74 shadow-sm'
                    : 'border-black/20 bg-white/62'
                } p-3.5 transition-colors`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedOlder((prev) => ({
                      ...prev,
                      [rel.version]: !isExpanded,
                    }))
                  }
                  className="w-full flex items-start justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-lg text-xs font-mono font-extrabold bg-pink-200/90 border border-black/25 text-black">
                        {rel.version}
                      </span>
                      <span className="text-[11px] font-bold text-black">
                        📅 {rel.date}
                      </span>
                      {rel.badge && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200/90 border border-black/25 text-black">
                          ✨ {rel.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-extrabold text-sm text-black mt-1.5 leading-snug">
                      {rel.title}
                    </h3>
                  </div>

                  <span className="w-7 h-7 rounded-lg bg-white/80 border border-black/20 inline-flex items-center justify-center text-black shrink-0 mt-0.5">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-black" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-black" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <ul className="mt-2.5 pt-2 border-t border-black/15 space-y-1.5">
                    {rel.highlights.map((line, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs sm:text-[13px] font-semibold text-black leading-relaxed"
                      >
                        <span className="text-black font-extrabold shrink-0 mt-0.5">•</span>
                        <span className="text-black">{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="relative z-10 px-4 sm:px-5 py-3 border-t border-black/15 bg-white/60 backdrop-blur-sm flex flex-wrap items-center justify-end gap-2">
          {mode === 'update-available' ? (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="h-9 px-4 rounded-full text-xs font-extrabold bg-white/85 hover:bg-white border border-black/25 text-black cursor-pointer"
              >
                Để sau
              </button>
              <button
                type="button"
                onClick={handleApplyUpdateNow}
                className="h-9 px-5 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200 hover:brightness-95 border-2 border-black/30 text-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5 text-black" />
                <span>Cập Nhật &amp; Tải Lại Ngay ✨</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="h-9 px-5 rounded-full text-xs sm:text-sm font-extrabold bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200 hover:brightness-95 border-2 border-black/30 text-black inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-black" />
              <span>Đã Xem Chi Tiết · Tiếp Tục 💖</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
