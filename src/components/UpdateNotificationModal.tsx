import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  Megaphone,
  MessageSquareHeart,
  PenTool,
  Plus,
  RefreshCw,
  ScrollText,
  Sparkles,
  Trash2,
  UserPlus,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  APP_RELEASE_HISTORY,
  CURRENT_RELEASE_VERSION,
  type AppReleaseNote,
} from '../data/releaseHistory';
import {
  ANNOUNCEMENTS_UPDATED_EVENT,
  clearOldCharacterNotices,
  clearOldOwnerNotices,
  deleteCharacterReleaseNotice,
  deleteOwnerAppNotice,
  dismissReleaseHistoryVersions,
  fetchServerAnnouncements,
  formatVnDateLabel,
  getPlatformSeenCharNoticeKey,
  getPlatformSeenOwnerNoticeKey,
  publishCharacterReleaseNotice,
  publishOwnerAppNotice,
  readLocalAnnouncementsState,
  updateAnnouncementsAutoClearSettings,
  type BakeryAnnouncementsState,
  type CharacterReleaseNotice,
  type OwnerAppNotice,
} from '../services/announcementsStore';
import { isImageAvatarSrc } from '../utils/avatarUpload';
import { triggerSparkleMagicBurst } from '../utils/confetti';
import { bakeryAudio } from '../utils/helpers';
import {
  applyUpdateReloadNow,
  compareReleaseVersions,
  getPlatformSeenReleaseKey,
  getPwaUpdateStatus,
  JUST_UPDATED_FORCE_KEY,
  OPEN_UPDATE_NOTICE_EVENT,
  subscribePwaUpdateStatus,
  type UpdateNoticeDetail,
  type UpdateNoticeTab,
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
  const { isAdmin, characters, openCharacterDetail, getAdminRequestHeaders, pushToast } = useBakery();

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<UpdateNoticeTab>('system-history');
  const [mode, setMode] = useState<'update-available' | 'just-updated' | 'history'>('just-updated');
  const [targetVersion, setTargetVersion] = useState<string>('');
  const [releaseVersion, setReleaseVersion] = useState<string>(CURRENT_RELEASE_VERSION);
  const [releases, setReleases] = useState<AppReleaseNote[]>(APP_RELEASE_HISTORY);
  const [buildVersion, setBuildVersion] = useState<string | null>(null);
  const [peerReleaseVersion, setPeerReleaseVersion] = useState<string | null>(null);
  const [peerOriginUrl, setPeerOriginUrl] = useState<string | null>(null);
  const [effect, setEffect] = useState<CuteUpdateEffectPreset>(() => pickRandomEffect());
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(() => bakeryAudio.isUnlocked());
  const [expandedOlder, setExpandedOlder] = useState<Record<string, boolean>>({});
  const effectBurstSeqRef = useRef(0);

  // Announcements state (New Char Upload Notices + Owner Web & App Edit Notices)
  const [announcements, setAnnouncements] = useState<BakeryAnnouncementsState>(() =>
    readLocalAnnouncementsState()
  );

  // Owner Composer State for Tab 1: Thông Báo Char Mới
  const [showCharComposer, setShowCharComposer] = useState(false);
  const [editingCharNoticeId, setEditingCharNoticeId] = useState<string | null>(null);
  const [selectedCharId, setSelectedCharId] = useState<string>('');
  const [charNoticeBadge, setCharNoticeBadge] = useState<string>('Char Mới Ra Lò');
  const [charNoticeMessage, setCharNoticeMessage] = useState<string>('');
  const [savingCharNotice, setSavingCharNotice] = useState(false);

  // Owner Composer State for Tab 2: Thông Báo Chỉnh Sửa Web & App
  const [editingOwnerNoticeId, setEditingOwnerNoticeId] = useState<string | null>(null);
  const [ownerTitle, setOwnerTitle] = useState<string>('');
  const [ownerVersionLabel, setOwnerVersionLabel] = useState<string>('Bảng Tin Chủ Tiệm');
  const [ownerBadge, setOwnerBadge] = useState<string>('Chỉnh sửa Web & App');
  const [ownerHighlightsText, setOwnerHighlightsText] = useState<string>('');
  const [savingOwnerNotice, setSavingOwnerNotice] = useState(false);

  const floatingStickers = useMemo(() => generateFloatingStickers(effect), [effect]);

  // Sort characters newest first so recently uploaded chars are always at top
  const sortedCharacters = useMemo(() => {
    return [...characters].sort(
      (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
    );
  }, [characters]);

  useEffect(() => {
    if (!selectedCharId && sortedCharacters.length > 0) {
      setSelectedCharId(sortedCharacters[0].id);
    }
  }, [selectedCharId, sortedCharacters]);

  // Combined Character Notices: explicit notices + auto-cards for characters in catalog
  const combinedCharNotices = useMemo((): CharacterReleaseNotice[] => {
    const explicit = announcements.charNotices || [];
    const deletedSet = new Set(announcements.deletedCharNoticeIds || []);
    const noticedCharIds = new Set(explicit.map((c) => c.characterId).filter(Boolean));
    const charById = new Map(characters.map((c) => [c.id, c]));

    // Enrich explicit notices with live character avatar/name if character exists locally
    const enrichedExplicit = explicit.map((item) => {
      const liveChar = item.characterId ? charById.get(item.characterId) : undefined;
      if (!liveChar) return item;
      return {
        ...item,
        characterName: item.characterName || liveChar.name,
        characterTitle: item.characterTitle || liveChar.roleTitle || liveChar.slogan || '',
        characterAvatar: liveChar.avatar || item.characterAvatar || '🧁',
        tags: item.tags.length > 0 ? item.tags : liveChar.tags || [],
      };
    });

    // Also include recent characters from the catalog that don't have an explicit notice yet
    const autoCharNotices: CharacterReleaseNotice[] = sortedCharacters
      .filter((c) => !noticedCharIds.has(c.id) && !deletedSet.has(`auto-char-${c.id}`))
      .slice(0, 20)
      .map((c) => {
        const ts = c.createdAt || c.updatedAt || Date.now();
        return {
          id: `auto-char-${c.id}`,
          characterId: c.id,
          characterName: c.name,
          characterTitle: c.roleTitle || c.slogan || '',
          characterAvatar: c.avatar || '🧁',
          tags: Array.isArray(c.tags) ? c.tags.slice(0, 6) : [],
          badge: 'Char Đã Đăng Tải',
          message:
            c.slogan ||
            c.description ||
            `Nhân vật "${c.name}" đã có mặt trên cả Web và App Tiệm Bánh Giấc Mơ!`,
          dateLabel: formatVnDateLabel(ts),
          createdAt: ts,
          updatedAt: c.updatedAt || ts,
        };
      });

    return [...enrichedExplicit, ...autoCharNotices];
  }, [announcements.charNotices, announcements.deletedCharNoticeIds, characters, sortedCharacters]);

  const dismissedReleaseSet = useMemo(
    () => new Set(announcements.dismissedReleaseVersions || []),
    [announcements.dismissedReleaseVersions]
  );

  const visibleReleases = useMemo(
    () => releases.filter((rel) => !dismissedReleaseSet.has(rel.version)),
    [releases, dismissedReleaseSet]
  );

  const autoClearOldUpdatesEnabled = announcements.autoClearOldUpdatesEnabled !== false;
  const autoClearOldOwnerNoticesEnabled = Boolean(announcements.autoClearOldOwnerNoticesEnabled);
  const [releaseAutoClearLeft, setReleaseAutoClearLeft] = useState<number | null>(null);
  const [ownerAutoClearLeft, setOwnerAutoClearLeft] = useState<number | null>(null);
  const oldReleaseVersionsToAutoClear = useMemo(
    () => visibleReleases.slice(1).map((rel) => rel.version),
    [visibleReleases]
  );
  const oldReleaseVersionsKey = useMemo(
    () => oldReleaseVersionsToAutoClear.join('|'),
    [oldReleaseVersionsToAutoClear]
  );
  const oldOwnerNoticeCount = Math.max(0, announcements.ownerNotices.length - 1);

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
      if (detail.initialTab) {
        setActiveTab(detail.initialTab);
      }
      setTargetVersion(detail.targetVersion || '');
      setReleaseVersion(nextReleaseVersion);
      setReleases(nextReleases);
      setBuildVersion(detail.buildVersion || getPwaUpdateStatus().appVersion);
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

  // Sync announcements from localStorage + server on mount & periodically so both Web and App pop up new notices
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleLocalUpdate = () => {
      setAnnouncements(readLocalAnnouncementsState());
    };
    window.addEventListener(ANNOUNCEMENTS_UPDATED_EVENT, handleLocalUpdate);

    const checkRemoteAnnouncements = async () => {
      const merged = await fetchServerAnnouncements();
      if (!merged) return;
      setAnnouncements(merged);

      // Check if there is a newly published Character Release Notice not yet seen on this device (Web vs App)
      const latestChar = merged.charNotices[0];
      if (latestChar) {
        let seenCharKey = '';
        try {
          seenCharKey = window.localStorage.getItem(getPlatformSeenCharNoticeKey()) || '';
        } catch {
          seenCharKey = '';
        }
        const latestCharToken = `${latestChar.id}:${latestChar.updatedAt}`;
        if (seenCharKey !== latestCharToken && Date.now() - latestChar.updatedAt < 7 * 24 * 3600 * 1000) {
          try {
            window.localStorage.setItem(getPlatformSeenCharNoticeKey(), latestCharToken);
          } catch {
            // Ignore
          }
          openNoticeModal({
            mode: 'history',
            initialTab: 'char-updates',
          });
          return;
        }
      }

      // Check if there is a newly published Owner Web/App Notice not yet seen on this device (Web vs App)
      const latestOwner = merged.ownerNotices[0];
      if (latestOwner) {
        let seenOwnerKey = '';
        try {
          seenOwnerKey = window.localStorage.getItem(getPlatformSeenOwnerNoticeKey()) || '';
        } catch {
          seenOwnerKey = '';
        }
        const latestOwnerToken = `${latestOwner.id}:${latestOwner.updatedAt}`;
        if (seenOwnerKey !== latestOwnerToken && Date.now() - latestOwner.updatedAt < 14 * 24 * 3600 * 1000) {
          try {
            window.localStorage.setItem(getPlatformSeenOwnerNoticeKey(), latestOwnerToken);
          } catch {
            // Ignore
          }
          openNoticeModal({
            mode: 'history',
            initialTab: 'owner-updates',
          });
        }
      }
    };

    void checkRemoteAnnouncements();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkRemoteAnnouncements();
      }
    }, 35_000);

    return () => {
      window.removeEventListener(ANNOUNCEMENTS_UPDATED_EVENT, handleLocalUpdate);
      window.clearInterval(intervalId);
    };
  }, [openNoticeModal]);

  // Track WebAudio unlock status so mobile browsers unlock on first touch
  useEffect(() => {
    return bakeryAudio.onUnlockChange((unlocked) => {
      setAudioUnlocked(unlocked);
    });
  }, []);

  // Automatically surface update notification once per newly arrived release version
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
      const serverHasNewerRelease =
        Boolean(pwa.latestReleaseVersion) &&
        compareReleaseVersions(pwa.latestReleaseVersion, CURRENT_RELEASE_VERSION) > 0;
      const shouldShowUpdateAvailable = pwa.updateAvailable || serverHasNewerRelease;
      if (forcedAfterReload || shouldShowUpdateAvailable || seenVersion !== CURRENT_RELEASE_VERSION) {
        openNoticeModal({
          mode: shouldShowUpdateAvailable ? 'update-available' : 'just-updated',
          initialTab: 'system-history',
          targetVersion: pwa.pendingTargetVersion || (serverHasNewerRelease ? pwa.latestReleaseVersion : undefined),
          releaseVersion: shouldShowUpdateAvailable ? pwa.latestReleaseVersion : CURRENT_RELEASE_VERSION,
          releases: shouldShowUpdateAvailable ? pwa.latestReleases : APP_RELEASE_HISTORY,
          buildVersion: pwa.appVersion,
        });
      }
    }, 550);

    return () => window.clearTimeout(timer);
  }, [openNoticeModal]);

  // Listen for live update detection from pwaUpdate.ts or manual triggers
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

  // Keep server release info & announcements fresh while modal is open
  useEffect(() => {
    if (!open) return;
    void fetchServerAnnouncements().then((merged) => {
      if (merged) setAnnouncements(merged);
    });
    return subscribePwaUpdateStatus((next) => {
      if (next.appVersion) setBuildVersion(next.appVersion);
      setPeerReleaseVersion(next.peerReleaseVersion || null);
      setPeerOriginUrl(next.peerOriginUrl || null);
      if (next.latestReleases.length > 0) {
        setReleases(next.latestReleases);
        setReleaseVersion(next.latestReleaseVersion);
      }
      if (
        next.updateAvailable ||
        (next.latestReleaseVersion &&
          compareReleaseVersions(next.latestReleaseVersion, CURRENT_RELEASE_VERSION) > 0)
      ) {
        setMode('update-available');
        setTargetVersion(next.pendingTargetVersion || next.latestReleaseVersion);
      }
    });
  }, [open]);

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
        const latestChar = announcements.charNotices[0];
        if (latestChar) {
          window.localStorage.setItem(
            getPlatformSeenCharNoticeKey(),
            `${latestChar.id}:${latestChar.updatedAt}`
          );
        }
        const latestOwner = announcements.ownerNotices[0];
        if (latestOwner) {
          window.localStorage.setItem(
            getPlatformSeenOwnerNoticeKey(),
            `${latestOwner.id}:${latestOwner.updatedAt}`
          );
        }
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

  // Handler: Publish or Update Character Release Notice (Tab 1)
  const handlePublishCharNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const chosenChar = characters.find((c) => c.id === selectedCharId) || sortedCharacters[0];
    if (!chosenChar && !charNoticeMessage.trim()) {
      pushToast('Anh hãy chọn nhân vật hoặc nhập lời nhắn thông báo nhé!', 'error');
      return;
    }
    setSavingCharNotice(true);
    try {
      const { notice, state } = await publishCharacterReleaseNotice({
        id: editingCharNoticeId || undefined,
        characterId: chosenChar?.id || '',
        characterName: chosenChar?.name || 'Nhân vật mới',
        characterTitle: chosenChar?.roleTitle || chosenChar?.slogan || '',
        characterAvatar: chosenChar?.avatar || '🧁',
        tags: chosenChar?.tags || [],
        badge: charNoticeBadge.trim() || 'Char Mới Ra Lò',
        message:
          charNoticeMessage.trim() ||
          chosenChar?.slogan ||
          chosenChar?.description ||
          `Nhân vật mới "${chosenChar?.name || 'Mới'}" vừa được Chủ Tiệm đăng tải lên cả Web và App!`,
        adminToken: getAdminRequestHeaders(),
      });
      setAnnouncements(state);
      try {
        window.localStorage.setItem(
          getPlatformSeenCharNoticeKey(),
          `${notice.id}:${notice.updatedAt}`
        );
      } catch {
        // Ignore
      }
      setEditingCharNoticeId(null);
      setCharNoticeMessage('');
      setShowCharComposer(false);
      fireCuteEffectsAndMusic(musicEnabled, false);
      pushToast(
        `Đã phát thông báo nhân vật "${notice.characterName}" lên cả Web và App! 🧁✨`,
        'sparkle'
      );
    } finally {
      setSavingCharNotice(false);
    }
  };

  const handleEditCharNotice = (notice: CharacterReleaseNotice) => {
    setEditingCharNoticeId(notice.id.startsWith('auto-char-') ? null : notice.id);
    if (notice.characterId) setSelectedCharId(notice.characterId);
    setCharNoticeBadge(notice.badge || 'Char Mới Ra Lò');
    setCharNoticeMessage(notice.message || '');
    setShowCharComposer(true);
  };

  const handleDeleteCharNotice = async (noticeId: string) => {
    if (!isAdmin) return;
    const next = await deleteCharacterReleaseNotice(noticeId, getAdminRequestHeaders());
    setAnnouncements(next);
    pushToast('Đã xoá thông báo nhân vật khỏi danh sách!', 'info');
  };

  // Handler: Publish or Update Owner Web & App Modification Notice (Tab 2)
  const handlePublishOwnerNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!ownerTitle.trim() && !ownerHighlightsText.trim()) {
      pushToast('Anh hãy nhập tiêu đề hoặc nội dung thông báo chỉnh sửa Web & App nhé!', 'error');
      return;
    }
    setSavingOwnerNotice(true);
    try {
      const lines = ownerHighlightsText
        .split('\n')
        .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
        .filter(Boolean);

      const { notice, state } = await publishOwnerAppNotice({
        id: editingOwnerNoticeId || undefined,
        title: ownerTitle.trim() || 'Thông báo chỉnh sửa Web & App từ Chủ Tiệm',
        versionLabel: ownerVersionLabel.trim() || 'Bảng Tin Chủ Tiệm',
        badge: ownerBadge.trim() || 'Chỉnh sửa Web & App',
        highlights:
          lines.length > 0
            ? lines
            : [ownerTitle.trim() || 'Đã cập nhật chỉnh sửa mới trên cả Web và App.'],
        adminToken: getAdminRequestHeaders(),
      });
      setAnnouncements(state);
      try {
        window.localStorage.setItem(
          getPlatformSeenOwnerNoticeKey(),
          `${notice.id}:${notice.updatedAt}`
        );
      } catch {
        // Ignore
      }
      setEditingOwnerNoticeId(null);
      setOwnerTitle('');
      setOwnerHighlightsText('');
      fireCuteEffectsAndMusic(musicEnabled, false);
      pushToast('Đã đăng thông báo chỉnh sửa Web & App thành công! 📢✨', 'sparkle');
    } finally {
      setSavingOwnerNotice(false);
    }
  };

  const handleEditOwnerNotice = (notice: OwnerAppNotice) => {
    setEditingOwnerNoticeId(notice.id);
    setOwnerTitle(notice.title);
    setOwnerVersionLabel(notice.versionLabel);
    setOwnerBadge(notice.badge);
    setOwnerHighlightsText(notice.highlights.join('\n'));
  };

  const handleDeleteOwnerNotice = async (noticeId: string) => {
    if (!isAdmin) return;
    const next = await deleteOwnerAppNotice(noticeId, getAdminRequestHeaders());
    setAnnouncements(next);
    if (editingOwnerNoticeId === noticeId) {
      setEditingOwnerNoticeId(null);
      setOwnerTitle('');
      setOwnerHighlightsText('');
    }
    pushToast('Đã xoá thông báo chỉnh sửa Web & App!', 'info');
  };

  const handleClearOldCharNotices = async (keepLatestCount = 1) => {
    if (!isAdmin) return;
    const idsToDelete = combinedCharNotices.slice(keepLatestCount).map((item) => item.id);
    if (idsToDelete.length === 0) return;
    const next = await clearOldCharacterNotices(idsToDelete, getAdminRequestHeaders());
    setAnnouncements(next);
    pushToast(
      keepLatestCount > 0
        ? `Đã xoá ${idsToDelete.length} thông báo nhân vật cũ (giữ lại ${keepLatestCount} mới nhất)!`
        : `Đã xoá sạch ${idsToDelete.length} thông báo nhân vật!`,
      'info'
    );
  };

  const handleClearOldOwnerNotices = useCallback(
    async (keepLatestCount = 1, isAutoClear = false) => {
      if (!isAdmin) return;
      const removedCount = Math.max(0, announcements.ownerNotices.length - keepLatestCount);
      if (removedCount === 0) return;
      const next = await clearOldOwnerNotices(keepLatestCount, getAdminRequestHeaders());
      setAnnouncements(next);
      if (editingOwnerNoticeId && !next.ownerNotices.some((n) => n.id === editingOwnerNoticeId)) {
        setEditingOwnerNoticeId(null);
        setOwnerTitle('');
        setOwnerHighlightsText('');
      }
      pushToast(
        isAutoClear
          ? `⏱️ Đã tự động xoá ${removedCount} thông báo Web & App cũ sau 5 giây!`
          : keepLatestCount > 0
            ? `Đã xoá ${removedCount} thông báo Web & App cũ!`
            : `Đã xoá sạch ${removedCount} thông báo Web & App!`,
        'info'
      );
    },
    [announcements.ownerNotices.length, editingOwnerNoticeId, getAdminRequestHeaders, isAdmin, pushToast]
  );

  const handleClearOldReleases = useCallback(
    async (keepLatestCount = 1, isAutoClear = false, silent = false) => {
      const versionsToHide = visibleReleases.slice(keepLatestCount).map((rel) => rel.version);
      if (versionsToHide.length === 0) return;
      const next = await dismissReleaseHistoryVersions(
        versionsToHide,
        isAdmin,
        isAdmin ? getAdminRequestHeaders() : undefined
      );
      setAnnouncements(next);
      if (!silent) {
        pushToast(
          isAutoClear
            ? `⏱️ Đã tự động xoá ${versionsToHide.length} thông báo update web cũ sau 5 giây (giữ lại bản mới nhất)!`
            : `Đã xoá ${versionsToHide.length} thông báo cập nhật cũ (giữ lại bản mới nhất)!`,
          'info'
        );
      }
    },
    [getAdminRequestHeaders, isAdmin, pushToast, visibleReleases]
  );

  const handleDismissSingleRelease = async (version: string) => {
    const next = await dismissReleaseHistoryVersions(
      [version],
      isAdmin,
      isAdmin ? getAdminRequestHeaders() : undefined
    );
    setAnnouncements(next);
    pushToast(`Đã xoá thông báo phiên bản ${version} khỏi danh sách!`, 'info');
  };

  const handleToggleAutoClearOldUpdates = async () => {
    const nextVal = !autoClearOldUpdatesEnabled;
    const next = await updateAnnouncementsAutoClearSettings({
      autoClearOldUpdatesEnabled: nextVal,
      syncToServer: isAdmin,
      adminToken: isAdmin ? getAdminRequestHeaders() : undefined,
    });
    setAnnouncements(next);
    pushToast(
      nextVal
        ? '⏱️ Đã BẬT tự động xoá thông báo update web cũ sau 5 giây!'
        : '⏸️ Đã TẮT tự động xoá thông báo update web cũ sau 5 giây.',
      'info'
    );
  };

  const handleToggleAutoClearOldOwnerNotices = async () => {
    if (!isAdmin) return;
    const nextVal = !autoClearOldOwnerNoticesEnabled;
    const next = await updateAnnouncementsAutoClearSettings({
      autoClearOldOwnerNoticesEnabled: nextVal,
      syncToServer: true,
      adminToken: getAdminRequestHeaders(),
    });
    setAnnouncements(next);
    pushToast(
      nextVal
        ? '⏱️ Đã BẬT tự động xoá thông báo Web & App cũ sau 5 giây!'
        : '⏸️ Đã TẮT tự động xoá thông báo Web & App cũ sau 5 giây.',
      'info'
    );
  };

  // Auto-delete old web update notifications after 5 seconds when enabled
  useEffect(() => {
    if (!autoClearOldUpdatesEnabled || !oldReleaseVersionsKey) {
      setReleaseAutoClearLeft(null);
      return;
    }

    if (open) {
      let remaining = 5;
      setReleaseAutoClearLeft(remaining);
      const timerId = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          window.clearInterval(timerId);
          setReleaseAutoClearLeft(null);
          void handleClearOldReleases(1, true, false);
        } else {
          setReleaseAutoClearLeft(remaining);
        }
      }, 1000);
      return () => {
        window.clearInterval(timerId);
      };
    }

    // Even when modal is closed (e.g. already seen version or closed early before 5s),
    // wait 5 seconds and clean up any leftover old web update notifications silently.
    setReleaseAutoClearLeft(null);
    const bgTimer = window.setTimeout(() => {
      void handleClearOldReleases(1, true, true);
    }, 5000);
    return () => {
      window.clearTimeout(bgTimer);
    };
  }, [autoClearOldUpdatesEnabled, handleClearOldReleases, oldReleaseVersionsKey, open]);

  // Optional 5-second auto-delete for Tab 2 Owner Web & App Notices when enabled by Admin
  useEffect(() => {
    if (!open || !isAdmin || !autoClearOldOwnerNoticesEnabled || oldOwnerNoticeCount <= 0) {
      setOwnerAutoClearLeft(null);
      return;
    }
    let remaining = 5;
    setOwnerAutoClearLeft(remaining);
    const timerId = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(timerId);
        setOwnerAutoClearLeft(null);
        void handleClearOldOwnerNotices(1, true);
      } else {
        setOwnerAutoClearLeft(remaining);
      }
    }, 1000);
    return () => {
      window.clearInterval(timerId);
    };
  }, [autoClearOldOwnerNoticesEnabled, handleClearOldOwnerNotices, isAdmin, oldOwnerNoticeCount, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-2.5 sm:p-5 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-notice-modal-title"
      onClick={handleUnlockInteraction}
    >
      <div
        className={`relative w-full max-w-2xl max-h-[92dvh] rounded-3xl overflow-hidden border-[3px] ${effect.borderColor} flex flex-col select-text`}
        style={{
          backgroundImage: `url('${UPDATE_BG_IMAGE}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          boxShadow: effect.glowShadow,
        }}
      >
        {/* Soft translucent frosted veil so the cute Pixel artwork stays crisp while black text pops clearly */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/65 via-pink-50/70 to-white/76 backdrop-blur-[1.5px] pointer-events-none"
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
        <div className="relative z-10 px-4 sm:px-5 pt-3.5 pb-2.5 border-b border-black/15 bg-white/60 backdrop-blur-sm flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border border-black/25 ${effect.accentBg} text-black`}
              >
                <Sparkles className="w-3 h-3 text-black shrink-0" />
                <span>
                  {activeTab === 'char-updates'
                    ? 'THÔNG BÁO CHAR MỚI UP'
                    : activeTab === 'owner-updates'
                      ? 'BẢNG TIN CHỈNH SỬA WEB & APP'
                      : mode === 'update-available'
                        ? 'CÓ BẢN CẬP NHẬT MỚI'
                        : 'NHẬT KÝ PHIÊN BẢN'}
                </span>
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-extrabold bg-white/90 border border-black/25 text-black">
                {releaseVersion}
              </span>
              {buildVersion && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/75 border border-black/20 text-black">
                  Build:{' '}
                  {(() => {
                    const prefix = `${releaseVersion}-`;
                    const stripped = buildVersion.startsWith(prefix)
                      ? buildVersion.slice(prefix.length)
                      : buildVersion;
                    const parts = stripped.split('-');
                    const tail = parts[parts.length - 1] || stripped;
                    return tail.length > 10 ? tail.slice(-8) : stripped.slice(0, 14);
                  })()}
                </span>
              )}
              {typeof window !== 'undefined' &&
                (window.location.hostname.includes('ais-pre-') ||
                  window.location.hostname.includes('ais-dev-')) && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white/80 border border-black/20 text-black">
                    {window.location.hostname.includes('ais-pre-')
                      ? 'App (ais-pre)'
                      : 'Web Dev (ais-dev)'}
                  </span>
                )}
            </div>

            <h2
              id="update-notice-modal-title"
              className="font-display font-extrabold text-base sm:text-lg text-black leading-snug [text-shadow:0_1px_0_rgba(255,255,255,0.95)]"
            >
              {activeTab === 'char-updates'
                ? '🧁 Thông Báo Nhân Vật Mới Đăng Tải (Web & App)'
                : activeTab === 'owner-updates'
                  ? '✍️ Thông Báo Chỉnh Sửa & Cập Nhật Web / App'
                  : mode === 'update-available'
                    ? `Phiên bản mới ${releaseVersion} đã sẵn sàng cho Web & App!`
                    : `Tiệm Bánh Giấc Mơ · Nhật Ký Phiên Bản (${releaseVersion})`}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center bg-white/85 hover:bg-pink-100 border border-black/25 text-black cursor-pointer shrink-0"
            aria-label="Đóng bảng thông báo"
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>

        {/* 3 Dedicated Navigation Tabs */}
        <div className="relative z-10 px-3 sm:px-5 py-2 border-b border-black/15 bg-white/55 grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('char-updates')}
            className={`px-2.5 py-2 rounded-2xl text-[11px] sm:text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'char-updates'
                ? 'bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200 border-black/40 text-black shadow-xs'
                : 'bg-white/80 hover:bg-white border-black/20 text-black/80'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 text-black shrink-0" />
            <span className="truncate">🧁 Char Mới ({combinedCharNotices.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('owner-updates')}
            className={`px-2.5 py-2 rounded-2xl text-[11px] sm:text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'owner-updates'
                ? 'bg-gradient-to-r from-purple-300 via-pink-300 to-rose-200 border-black/40 text-black shadow-xs'
                : 'bg-white/80 hover:bg-white border-black/20 text-black/80'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 text-black shrink-0" />
            <span className="truncate">
              {isAdmin ? '✍️ Viết TB Web & App' : '📢 TB Web & App'} ({announcements.ownerNotices.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('system-history')}
            className={`px-2.5 py-2 rounded-2xl text-[11px] sm:text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'system-history'
                ? 'bg-gradient-to-r from-amber-200 via-pink-200 to-rose-200 border-black/40 text-black shadow-xs'
                : 'bg-white/80 hover:bg-white border-black/20 text-black/80'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5 text-black shrink-0" />
            <span className="truncate">📜 Nhật Ký ({visibleReleases.length})</span>
          </button>
        </div>

        {/* Cute Audio & Random Effect Quick Toolbar */}
        <div className="relative z-10 px-4 sm:px-5 py-1.5 border-b border-black/15 bg-white/45 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMusic}
              className="h-7 px-2.5 rounded-full text-[11px] font-extrabold bg-white/88 hover:bg-white border border-black/25 text-black inline-flex items-center gap-1 cursor-pointer"
            >
              {musicEnabled ? (
                <Volume2 className="w-3 h-3 text-black" />
              ) : (
                <VolumeX className="w-3 h-3 text-black" />
              )}
              <span>
                {musicEnabled
                  ? audioUnlocked
                    ? 'Nhạc Nền: Bật'
                    : 'Chạm Bật Nhạc'
                  : 'Nhạc Nền: Tắt'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRerollEffect}
              className="h-7 px-2.5 rounded-full text-[11px] font-extrabold bg-pink-200/90 hover:bg-pink-300/90 border border-black/25 text-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Wand2 className="w-3 h-3 text-black" />
              <span>Đổi Hiệu Ứng ({effect.emojis[0]})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {releaseAutoClearLeft !== null && (
              <span className="h-6 px-2.5 rounded-full text-[10px] font-extrabold bg-amber-200/95 border border-black/25 text-black inline-flex items-center gap-1 animate-pulse">
                <Clock className="w-3 h-3 text-black" />
                <span>Tự xoá update cũ sau {releaseAutoClearLeft}s</span>
              </span>
            )}
            <span className="text-[11px] font-bold text-black [text-shadow:0_1px_0_rgba(255,255,255,0.9)]">
              Đồng bộ cả Web &amp; App trên máy
            </span>
          </div>
        </div>

        {peerReleaseVersion && peerReleaseVersion !== releaseVersion && (
          <div className="relative z-10 mx-3 sm:mx-5 mt-2 p-2.5 rounded-2xl border-2 border-amber-500/80 bg-amber-100/95 text-black text-[11px] sm:text-xs font-bold flex flex-wrap items-center justify-between gap-2">
            <span>
              Web chính (ais-dev) đang chạy bản <span className="font-mono font-extrabold">{peerReleaseVersion}</span> mới hơn bản đang mở (<span className="font-mono font-extrabold">{releaseVersion}</span>).
            </span>
            {peerOriginUrl && (
              <a
                href={peerOriginUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-7 px-3 rounded-full bg-white border border-black/30 text-[11px] font-extrabold text-black inline-flex items-center shrink-0 hover:bg-pink-100"
              >
                Mở Web {peerReleaseVersion} ↗
              </a>
            )}
          </div>
        )}

        {/* TAB 1: THÔNG BÁO KHI UP ĐĂNG TẢI CHAR MỚI (WEB & APP) */}
        {activeTab === 'char-updates' && (
          <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3">
            {isAdmin && (
              <div className="rounded-2xl border-2 border-black/30 bg-white/82 p-3.5 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-black">
                    <Megaphone className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>
                      {editingCharNoticeId
                        ? 'Chỉnh sửa thông báo Nhân Vật Mới'
                        : 'Đăng thông báo Up Char Mới lên Web & App'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCharComposer((v) => !v);
                      setEditingCharNoticeId(null);
                    }}
                    className="h-7 px-3 rounded-full text-[11px] font-extrabold bg-pink-200 hover:bg-pink-300 border border-black/25 text-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-black" />
                    <span>{showCharComposer ? 'Thu gọn' : 'Tạo thông báo Char'}</span>
                  </button>
                </div>

                <p className="text-[11px] font-semibold text-black/85 leading-relaxed">
                  Mỗi khi anh nướng/đăng nhân vật mới, hệ thống sẽ tự động tạo thông báo tại đây và bật thông báo trên cả Web lẫn App trong máy. Anh cũng có thể chọn bất kỳ nhân vật nào bên dưới để phát thông báo riêng!
                </p>

                {showCharComposer && (
                  <form onSubmit={handlePublishCharNotice} className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-extrabold text-black mb-1">
                          Chọn Nhân Vật đăng thông báo
                        </label>
                        <select
                          value={selectedCharId}
                          onChange={(e) => setSelectedCharId(e.target.value)}
                          className="w-full h-9 px-3 rounded-xl border border-black/30 bg-white text-xs font-bold text-black focus:outline-none"
                        >
                          {sortedCharacters.map((c) => {
                            const subLabel = c.roleTitle || c.slogan || '';
                            return (
                              <option key={c.id} value={c.id}>
                                {c.name} {subLabel ? `· ${subLabel.slice(0, 32)}` : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold text-black mb-1">
                          Nhãn thông báo
                        </label>
                        <input
                          type="text"
                          value={charNoticeBadge}
                          onChange={(e) => setCharNoticeBadge(e.target.value)}
                          placeholder="VD: Char Mới Ra Lò, Cập Nhật Cốt Truyện..."
                          className="w-full h-9 px-3 rounded-xl border border-black/30 bg-white text-xs font-bold text-black focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold text-black mb-1">
                        Lời nhắn giới thiệu khi Up Char Mới (hiển thị trên Web &amp; App)
                      </label>
                      <textarea
                        rows={2}
                        value={charNoticeMessage}
                        onChange={(e) => setCharNoticeMessage(e.target.value)}
                        placeholder="Nhập lời giới thiệu nhân vật mới hoặc điểm đặc biệt của char..."
                        className="w-full p-2.5 rounded-xl border border-black/30 bg-white text-xs font-semibold text-black focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {editingCharNoticeId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCharNoticeId(null);
                            setCharNoticeMessage('');
                            setShowCharComposer(false);
                          }}
                          className="h-8 px-3 rounded-full text-xs font-extrabold bg-white border border-black/25 text-black cursor-pointer"
                        >
                          Huỷ
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={savingCharNotice}
                        className="h-8 px-4 rounded-full text-xs font-extrabold bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200 border border-black/35 text-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                      >
                        <Megaphone className="w-3.5 h-3.5 text-black" />
                        <span>
                          {savingCharNotice
                            ? 'Đang phát...'
                            : editingCharNoticeId
                              ? 'Lưu Chỉnh Sửa Thông Báo Char'
                              : '📣 Phát Thông Báo Char Mới Lên Web & App'}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {isAdmin && combinedCharNotices.length > 0 && (
              <div className="rounded-2xl border border-black/20 bg-white/75 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-black/80">
                  Hiện có {combinedCharNotices.length} thông báo nhân vật
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {combinedCharNotices.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void handleClearOldCharNotices(1)}
                      className="h-7 px-3 rounded-full text-[11px] font-extrabold bg-rose-100 hover:bg-rose-200 border border-black/25 text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Xoá thông báo cũ</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleClearOldCharNotices(0)}
                    className="h-7 px-2.5 rounded-full text-[11px] font-bold bg-white hover:bg-red-50 border border-black/20 text-black/80 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Xoá hết</span>
                  </button>
                </div>
              </div>
            )}

            {combinedCharNotices.length === 0 ? (
              <div className="rounded-2xl border border-black/20 bg-white/75 p-6 text-center text-xs font-bold text-black">
                Chưa có thông báo nhân vật mới nào. Khi anh đăng tải nhân vật mới, thông báo sẽ hiện ngay tại đây!
              </div>
            ) : (
              combinedCharNotices.map((item, idx) => {
                const isLatest = idx === 0;
                const hasImageAvatar = isImageAvatarSrc(item.characterAvatar);

                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border ${
                      isLatest
                        ? 'border-black/35 bg-white/82 shadow-sm'
                        : 'border-black/20 bg-white/68'
                    } p-3.5 transition-all`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-2xl border-2 border-pink-400/80 bg-pink-100/90 overflow-hidden shrink-0 flex items-center justify-center text-2xl shadow-xs">
                        {hasImageAvatar ? (
                          <img
                            src={item.characterAvatar}
                            alt={item.characterName}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span>{item.characterAvatar || '🧁'}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-200/95 border border-black/25 text-black">
                            ✨ {item.badge}
                          </span>
                          <span className="text-[11px] font-bold text-black">
                            📅 {item.dateLabel}
                          </span>
                          {isLatest && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200/95 border border-black/25 text-black">
                              Mới nhất
                            </span>
                          )}
                        </div>

                        <h3 className="font-display font-extrabold text-sm sm:text-base text-black mt-1 leading-snug">
                          {item.characterName}
                        </h3>
                        {item.characterTitle && (
                          <p className="text-[11px] font-bold text-black/80 line-clamp-1">
                            {item.characterTitle}
                          </p>
                        )}

                        <p className="text-xs font-semibold text-black mt-1.5 leading-relaxed whitespace-pre-line">
                          {item.message}
                        </p>

                        {item.tags.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1 mt-2">
                            {item.tags.slice(0, 6).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-pink-100/90 border border-black/15 text-black"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-black/10">
                          {item.characterId ? (
                            <button
                              type="button"
                              onClick={() => {
                                handleClose();
                                openCharacterDetail(item.characterId);
                              }}
                              className="h-8 px-3.5 rounded-full text-xs font-extrabold bg-gradient-to-r from-pink-300 via-rose-300 to-amber-200 hover:brightness-95 border border-black/30 text-black inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            >
                              <MessageSquareHeart className="w-3.5 h-3.5 text-black" />
                              <span>Xem &amp; Trò Chuyện Ngay</span>
                            </button>
                          ) : (
                            <span />
                          )}

                          {isAdmin && (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditCharNotice(item)}
                                className="h-7 px-2.5 rounded-xl text-[11px] font-extrabold bg-white/90 hover:bg-amber-100 border border-black/25 text-black inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3 text-black" />
                                <span>Sửa</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteCharNotice(item.id)}
                                className="h-7 px-2.5 rounded-xl text-[11px] font-extrabold bg-white/90 hover:bg-red-100 border border-black/25 text-red-700 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Xoá</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: TAB RIÊNG ĐỂ ANH VIẾT THÔNG BÁO CHỈNH SỬA WEB VÀ APP */}
        {activeTab === 'owner-updates' && (
          <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3">
            {isAdmin && (
              <form
                onSubmit={handlePublishOwnerNotice}
                className="rounded-2xl border-2 border-black/35 bg-white/85 p-3.5 space-y-2.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-black">
                    <PenTool className="w-4 h-4 text-purple-700 shrink-0" />
                    <span>
                      {editingOwnerNoticeId
                        ? 'Chỉnh sửa thông báo Web & App đã đăng'
                        : '✍️ Viết Thông Báo Chỉnh Sửa Web & App (Chủ Tiệm)'}
                    </span>
                  </div>
                  {editingOwnerNoticeId && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 border border-black/25 text-black">
                      Đang sửa
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-extrabold text-black mb-1">
                      Mã / Phiên bản hiển thị
                    </label>
                    <input
                      type="text"
                      value={ownerVersionLabel}
                      onChange={(e) => setOwnerVersionLabel(e.target.value)}
                      placeholder="VD: Bảng Tin Chủ Tiệm, v4.32..."
                      className="w-full h-9 px-3 rounded-xl border border-black/30 bg-white text-xs font-bold text-black focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-black mb-1">
                      Nhãn nổi bật
                    </label>
                    <input
                      type="text"
                      value={ownerBadge}
                      onChange={(e) => setOwnerBadge(e.target.value)}
                      placeholder="VD: Chỉnh sửa Web & App, Tính năng mới..."
                      className="w-full h-9 px-3 rounded-xl border border-black/30 bg-white text-xs font-bold text-black focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-black mb-1">
                    Tiêu đề thông báo chỉnh sửa Web &amp; App
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerTitle}
                    onChange={(e) => setOwnerTitle(e.target.value)}
                    placeholder="Nhập tiêu đề thông báo của anh..."
                    className="w-full h-9 px-3 rounded-xl border border-black/30 bg-white text-xs font-bold text-black focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-black mb-1">
                    Nội dung chi tiết các mục chỉnh sửa (mỗi dòng là 1 mục thông báo)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={ownerHighlightsText}
                    onChange={(e) => setOwnerHighlightsText(e.target.value)}
                    placeholder={
                      'Nhập các dòng thông báo chỉnh sửa Web & App...\nVí dụ:\n- Đã cập nhật thêm khung avatar mới trong Shop\n- Tối ưu tốc độ chạy mượt trên cả Web và App'
                    }
                    className="w-full p-2.5 rounded-xl border border-black/30 bg-white text-xs font-semibold text-black leading-relaxed focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {editingOwnerNoticeId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingOwnerNoticeId(null);
                        setOwnerTitle('');
                        setOwnerHighlightsText('');
                      }}
                      className="h-8 px-3.5 rounded-full text-xs font-extrabold bg-white border border-black/25 text-black cursor-pointer"
                    >
                      Huỷ sửa
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingOwnerNotice}
                    className="h-9 px-4 rounded-full text-xs font-extrabold bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200 hover:brightness-95 border border-black/35 text-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
                  >
                    <Megaphone className="w-3.5 h-3.5 text-black" />
                    <span>
                      {savingOwnerNotice
                        ? 'Đang đăng...'
                        : editingOwnerNoticeId
                          ? '💾 Lưu Chỉnh Sửa Thông Báo'
                          : '📢 Đăng Thông Báo Lên Cả Web & App'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {isAdmin && announcements.ownerNotices.length > 0 && (
              <div className="rounded-2xl border border-black/20 bg-white/75 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-black/80">
                  Hiện có {announcements.ownerNotices.length} thông báo Web &amp; App
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleToggleAutoClearOldOwnerNotices()}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-extrabold border border-black/25 inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      autoClearOldOwnerNoticesEnabled
                        ? 'bg-amber-200 hover:bg-amber-300 text-black'
                        : 'bg-white hover:bg-pink-50 text-black/75'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>
                      {autoClearOldOwnerNoticesEnabled
                        ? ownerAutoClearLeft !== null
                          ? `Tự xoá 5s: Bật (${ownerAutoClearLeft}s)`
                          : 'Tự xoá 5s: Bật'
                        : 'Tự xoá 5s: Tắt'}
                    </span>
                  </button>
                  {announcements.ownerNotices.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void handleClearOldOwnerNotices(1)}
                      className="h-7 px-3 rounded-full text-[11px] font-extrabold bg-rose-100 hover:bg-rose-200 border border-black/25 text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Xoá thông báo cũ</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleClearOldOwnerNotices(0)}
                    className="h-7 px-2.5 rounded-full text-[11px] font-bold bg-white hover:bg-red-50 border border-black/20 text-black/80 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Xoá hết</span>
                  </button>
                </div>
              </div>
            )}

            {announcements.ownerNotices.length === 0 ? (
              <div className="rounded-2xl border border-black/20 bg-white/75 p-6 text-center space-y-1.5">
                <div className="text-base font-extrabold text-black">
                  📢 Bảng Tin Thông Báo Chỉnh Sửa Web &amp; App
                </div>
                <p className="text-xs font-semibold text-black/80">
                  {isAdmin
                    ? 'Anh hãy viết thông báo chỉnh sửa đầu tiên ở khung phía trên để phát lên cả Web và App trên máy nhé!'
                    : 'Hiện chưa có thông báo chỉnh sửa mới nào từ Chủ Tiệm.'}
                </p>
              </div>
            ) : (
              announcements.ownerNotices.map((notice, index) => {
                const isLatest = index === 0;
                return (
                  <div
                    key={notice.id}
                    className={`rounded-2xl border ${
                      isLatest
                        ? 'border-black/35 bg-white/82 shadow-sm'
                        : 'border-black/20 bg-white/68'
                    } p-3.5 space-y-2`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-lg text-xs font-mono font-extrabold bg-purple-200/95 border border-black/25 text-black">
                            {notice.versionLabel}
                          </span>
                          <span className="text-[11px] font-bold text-black">
                            📅 {notice.dateLabel}
                          </span>
                          {notice.badge && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200/95 border border-black/25 text-black">
                              ✨ {notice.badge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-extrabold text-sm sm:text-base text-black mt-1.5 leading-snug">
                          {notice.title}
                        </h3>
                      </div>

                      {isAdmin && (
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditOwnerNotice(notice)}
                            className="h-7 px-2.5 rounded-xl text-[11px] font-extrabold bg-white/90 hover:bg-amber-100 border border-black/25 text-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3 text-black" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteOwnerNotice(notice.id)}
                            className="h-7 px-2.5 rounded-xl text-[11px] font-extrabold bg-white/90 hover:bg-red-100 border border-black/25 text-red-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Xoá</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <ul className="pt-2 border-t border-black/15 space-y-1.5">
                      {notice.highlights.map((line, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs sm:text-[13px] font-semibold text-black leading-relaxed"
                        >
                          <span className="text-black font-extrabold shrink-0 mt-0.5">•</span>
                          <span className="text-black">{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: NHẬT KÝ PHIÊN BẢN HỆ THỐNG */}
        {activeTab === 'system-history' && (
          <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3">
            <div className="rounded-2xl border border-black/20 bg-white/78 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-black/85">
                Đang hiển thị {visibleReleases.length} thông báo cập nhật
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleToggleAutoClearOldUpdates()}
                  className={`h-7 px-2.5 rounded-full text-[11px] font-extrabold border border-black/25 inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    autoClearOldUpdatesEnabled
                      ? 'bg-amber-200 hover:bg-amber-300 text-black'
                      : 'bg-white hover:bg-pink-50 text-black/75'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>
                    {autoClearOldUpdatesEnabled
                      ? releaseAutoClearLeft !== null
                        ? `Tự xoá cũ 5s: Bật (${releaseAutoClearLeft}s)`
                        : 'Tự xoá cũ 5s: Bật'
                      : 'Tự xoá cũ 5s: Tắt'}
                  </span>
                </button>
                {visibleReleases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => void handleClearOldReleases(1)}
                    className="h-7 px-3 rounded-full text-[11px] font-extrabold bg-rose-100 hover:bg-rose-200 border border-black/25 text-red-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Xoá thông báo cũ</span>
                  </button>
                )}
              </div>
            </div>

            {visibleReleases.length === 0 ? (
              <div className="rounded-2xl border border-black/20 bg-white/75 p-6 text-center">
                <p className="text-xs font-bold text-black">
                  Đã xoá toàn bộ thông báo cập nhật cũ khỏi danh sách.
                </p>
              </div>
            ) : (
              visibleReleases.map((rel, index) => {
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
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOlder((prev) => ({
                            ...prev,
                            [rel.version]: !isExpanded,
                          }))
                        }
                        className="flex-1 min-w-0 flex items-start justify-between gap-2 text-left cursor-pointer"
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

                      {!isLatest && (
                        <button
                          type="button"
                          onClick={() => void handleDismissSingleRelease(rel.version)}
                          title={`Xoá thông báo ${rel.version}`}
                          aria-label={`Xoá thông báo ${rel.version}`}
                          className="w-7 h-7 rounded-lg bg-white/85 hover:bg-red-100 border border-black/20 inline-flex items-center justify-center text-red-700 shrink-0 mt-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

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
              })
            )}
          </div>
        )}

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
              <span>Đã Xem Thông Báo · Tiếp Tục 💖</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
