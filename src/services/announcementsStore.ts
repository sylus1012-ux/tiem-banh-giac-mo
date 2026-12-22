import { notifyLocalModuleMutated } from '../utils/appSync';

export const ANNOUNCEMENTS_STORAGE_KEY = 'tbgm_bakery_announcements_v1';
export const STICKY_DISMISSED_RELEASES_KEY = 'tbgm_dismissed_releases_sticky_v1';
export const ANNOUNCEMENTS_UPDATED_EVENT = 'tbgm:announcements-updated';

export interface CharacterReleaseNotice {
  id: string;
  characterId: string;
  characterName: string;
  characterTitle: string;
  characterAvatar: string;
  tags: string[];
  badge: string;
  message: string;
  dateLabel: string;
  createdAt: number;
  updatedAt: number;
}

export interface OwnerAppNotice {
  id: string;
  title: string;
  versionLabel: string;
  badge: string;
  highlights: string[];
  dateLabel: string;
  createdAt: number;
  updatedAt: number;
}

export interface BakeryAnnouncementsState {
  charNotices: CharacterReleaseNotice[];
  deletedCharNoticeIds: string[];
  ownerNotices: OwnerAppNotice[];
  deletedOwnerNoticeIds: string[];
  dismissedReleaseVersions: string[];
  autoClearOldUpdatesEnabled: boolean;
  autoClearOldOwnerNoticesEnabled: boolean;
  autoClearSettingsUpdatedAt: number;
  updatedAt: number;
}

export function formatVnDateLabel(ts = Date.now()): string {
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} · ${hh}:${min}`;
}

export function getPlatformSeenCharNoticeKey(): string {
  if (typeof window === 'undefined') return 'tbgm_seen_char_notice_web_v1';
  try {
    const isStandaloneApp =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    return isStandaloneApp
      ? 'tbgm_seen_char_notice_app_v1'
      : 'tbgm_seen_char_notice_web_v1';
  } catch {
    return 'tbgm_seen_char_notice_web_v1';
  }
}

export function getPlatformSeenOwnerNoticeKey(): string {
  if (typeof window === 'undefined') return 'tbgm_seen_owner_notice_web_v1';
  try {
    const isStandaloneApp =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    return isStandaloneApp
      ? 'tbgm_seen_owner_notice_app_v1'
      : 'tbgm_seen_owner_notice_web_v1';
  } catch {
    return 'tbgm_seen_owner_notice_web_v1';
  }
}

function readStickyDismissedReleases(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STICKY_DISMISSED_RELEASES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .map((x) => x.trim())
      )
    ).slice(-1000);
  } catch {
    return [];
  }
}

function writeStickyDismissedReleases(versions: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = Array.from(
      new Set(
        versions
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .map((x) => x.trim())
      )
    ).slice(-1000);
    window.localStorage.setItem(STICKY_DISMISSED_RELEASES_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
}

function createDefaultAnnouncementsState(): BakeryAnnouncementsState {
  return {
    charNotices: [],
    deletedCharNoticeIds: [],
    ownerNotices: [],
    deletedOwnerNoticeIds: [],
    dismissedReleaseVersions: readStickyDismissedReleases(),
    autoClearOldUpdatesEnabled: true,
    autoClearOldOwnerNoticesEnabled: false,
    autoClearSettingsUpdatedAt: 0,
    updatedAt: 0,
  };
}

export function normalizeAnnouncementsState(raw: unknown): BakeryAnnouncementsState {
  if (!raw || typeof raw !== 'object') return createDefaultAnnouncementsState();
  const obj = raw as Record<string, unknown>;
  const deletedCharNoticeIds = Array.isArray(obj.deletedCharNoticeIds)
    ? obj.deletedCharNoticeIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : [];
  const deletedOwnerNoticeIds = Array.isArray(obj.deletedOwnerNoticeIds)
    ? obj.deletedOwnerNoticeIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : [];
  const dismissedReleaseVersions = Array.from(
    new Set([
      ...(Array.isArray(obj.dismissedReleaseVersions)
        ? obj.dismissedReleaseVersions
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim())
        : []),
    ])
  ).slice(-1000);
  const delCharSet = new Set(deletedCharNoticeIds);
  const delOwnerSet = new Set(deletedOwnerNoticeIds);

  const charNotices: CharacterReleaseNotice[] = Array.isArray(obj.charNotices)
    ? obj.charNotices
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => {
          const createdAt = Number(item.createdAt) || Date.now();
          const updatedAt = Number(item.updatedAt) || createdAt;
          return {
            id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `cn-${createdAt}`,
            characterId: typeof item.characterId === 'string' ? item.characterId.trim() : '',
            characterName:
              typeof item.characterName === 'string' && item.characterName.trim()
                ? item.characterName.trim()
                : 'Nhân vật mới',
            characterTitle:
              typeof item.characterTitle === 'string' ? item.characterTitle.trim() : '',
            characterAvatar:
              typeof item.characterAvatar === 'string' && item.characterAvatar.trim()
                ? item.characterAvatar.trim()
                : '🧁',
            tags: Array.isArray(item.tags)
              ? item.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 8)
              : [],
            badge:
              typeof item.badge === 'string' && item.badge.trim()
                ? item.badge.trim()
                : 'Char Mới Ra Lò',
            message:
              typeof item.message === 'string' && item.message.trim()
                ? item.message.trim()
                : 'Nhân vật mới vừa được Chủ Tiệm đăng tải lên Tiệm Bánh Giấc Mơ!',
            dateLabel:
              typeof item.dateLabel === 'string' && item.dateLabel.trim()
                ? item.dateLabel.trim()
                : formatVnDateLabel(updatedAt),
            createdAt,
            updatedAt,
          };
        })
        .filter((item) => !delCharSet.has(item.id))
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 60)
    : [];

  const ownerNotices: OwnerAppNotice[] = Array.isArray(obj.ownerNotices)
    ? obj.ownerNotices
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => {
          const createdAt = Number(item.createdAt) || Date.now();
          const updatedAt = Number(item.updatedAt) || createdAt;
          const highlights = Array.isArray(item.highlights)
            ? item.highlights
                .filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
                .map((h) => h.trim())
            : [];
          return {
            id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `on-${createdAt}`,
            title:
              typeof item.title === 'string' && item.title.trim()
                ? item.title.trim()
                : 'Thông báo cập nhật Tiệm Bánh',
            versionLabel:
              typeof item.versionLabel === 'string' && item.versionLabel.trim()
                ? item.versionLabel.trim()
                : 'Bảng Tin Chủ Tiệm',
            badge:
              typeof item.badge === 'string' && item.badge.trim()
                ? item.badge.trim()
                : 'Chỉnh sửa Web & App',
            highlights: highlights.length > 0 ? highlights : ['Đã cập nhật chỉnh sửa mới trên Web và App.'],
            dateLabel:
              typeof item.dateLabel === 'string' && item.dateLabel.trim()
                ? item.dateLabel.trim()
                : formatVnDateLabel(updatedAt),
            createdAt,
            updatedAt,
          };
        })
        .filter((item) => !delOwnerSet.has(item.id))
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 60)
    : [];

  const autoClearOldUpdatesEnabled =
    typeof obj.autoClearOldUpdatesEnabled === 'boolean' ? obj.autoClearOldUpdatesEnabled : true;
  const autoClearOldOwnerNoticesEnabled =
    typeof obj.autoClearOldOwnerNoticesEnabled === 'boolean'
      ? obj.autoClearOldOwnerNoticesEnabled
      : false;
  const autoClearSettingsUpdatedAt = Number(obj.autoClearSettingsUpdatedAt) || 0;

  return {
    charNotices,
    deletedCharNoticeIds,
    ownerNotices,
    deletedOwnerNoticeIds,
    dismissedReleaseVersions,
    autoClearOldUpdatesEnabled,
    autoClearOldOwnerNoticesEnabled,
    autoClearSettingsUpdatedAt,
    updatedAt: Number(obj.updatedAt) || 0,
  };
}

export function mergeAnnouncementsStates(
  a: BakeryAnnouncementsState,
  b: BakeryAnnouncementsState
): BakeryAnnouncementsState {
  const deletedCharNoticeIds = Array.from(
    new Set([...(a.deletedCharNoticeIds || []), ...(b.deletedCharNoticeIds || [])])
  );
  const deletedOwnerNoticeIds = Array.from(
    new Set([...(a.deletedOwnerNoticeIds || []), ...(b.deletedOwnerNoticeIds || [])])
  );
  const dismissedReleaseVersions = Array.from(
    new Set([
      ...(a.dismissedReleaseVersions || []),
      ...(b.dismissedReleaseVersions || []),
      ...readStickyDismissedReleases(),
    ])
  ).slice(-1000);
  const aSettingsTs = a.autoClearSettingsUpdatedAt || 0;
  const bSettingsTs = b.autoClearSettingsUpdatedAt || 0;
  const useASettings = aSettingsTs >= bSettingsTs;
  const autoClearOldUpdatesEnabled = useASettings
    ? typeof a.autoClearOldUpdatesEnabled === 'boolean'
      ? a.autoClearOldUpdatesEnabled
      : true
    : typeof b.autoClearOldUpdatesEnabled === 'boolean'
      ? b.autoClearOldUpdatesEnabled
      : true;
  const autoClearOldOwnerNoticesEnabled = useASettings
    ? Boolean(a.autoClearOldOwnerNoticesEnabled)
    : Boolean(b.autoClearOldOwnerNoticesEnabled);
  const autoClearSettingsUpdatedAt = Math.max(aSettingsTs, bSettingsTs);
  const delCharSet = new Set(deletedCharNoticeIds);
  const delOwnerSet = new Set(deletedOwnerNoticeIds);

  const charMap = new Map<string, CharacterReleaseNotice>();
  for (const item of [...(a.charNotices || []), ...(b.charNotices || [])]) {
    if (!item || !item.id || delCharSet.has(item.id)) continue;
    const prev = charMap.get(item.id);
    if (!prev || (item.updatedAt || 0) >= (prev.updatedAt || 0)) {
      charMap.set(item.id, item);
    }
  }

  const ownerMap = new Map<string, OwnerAppNotice>();
  for (const item of [...(a.ownerNotices || []), ...(b.ownerNotices || [])]) {
    if (!item || !item.id || delOwnerSet.has(item.id)) continue;
    const prev = ownerMap.get(item.id);
    if (!prev || (item.updatedAt || 0) >= (prev.updatedAt || 0)) {
      ownerMap.set(item.id, item);
    }
  }

  return {
    charNotices: Array.from(charMap.values())
      .sort((x, y) => y.updatedAt - x.updatedAt)
      .slice(0, 60),
    deletedCharNoticeIds,
    ownerNotices: Array.from(ownerMap.values())
      .sort((x, y) => y.updatedAt - x.updatedAt)
      .slice(0, 60),
    deletedOwnerNoticeIds,
    dismissedReleaseVersions,
    autoClearOldUpdatesEnabled,
    autoClearOldOwnerNoticesEnabled,
    autoClearSettingsUpdatedAt,
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
  };
}

export function readLocalAnnouncementsState(): BakeryAnnouncementsState {
  if (typeof window === 'undefined') return createDefaultAnnouncementsState();
  const stickyDismissed = readStickyDismissedReleases();
  try {
    const raw = window.localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY);
    if (!raw) return createDefaultAnnouncementsState();
    const normalized = normalizeAnnouncementsState(JSON.parse(raw));
    if (stickyDismissed.length > 0) {
      normalized.dismissedReleaseVersions = Array.from(
        new Set([...normalized.dismissedReleaseVersions, ...stickyDismissed])
      ).slice(-1000);
    }
    return normalized;
  } catch {
    return createDefaultAnnouncementsState();
  }
}

export function writeLocalAnnouncementsState(
  state: BakeryAnnouncementsState,
  notifySync = true
): BakeryAnnouncementsState {
  const normalized = normalizeAnnouncementsState(state);
  const stickyMerged = Array.from(
    new Set([...normalized.dismissedReleaseVersions, ...readStickyDismissedReleases()])
  ).slice(-1000);
  normalized.dismissedReleaseVersions = stickyMerged;
  if (typeof window !== 'undefined') {
    writeStickyDismissedReleases(stickyMerged);
    try {
      // Strip giant data:image base64 avatars (> 18KB) down to compact or keep URLs/small thumbnails so localStorage stays super fast
      const compact: BakeryAnnouncementsState = {
        ...normalized,
        charNotices: normalized.charNotices.map((c) => ({
          ...c,
          characterAvatar:
            typeof c.characterAvatar === 'string' && c.characterAvatar.length > 35000
              ? c.characterAvatar
              : c.characterAvatar,
        })),
      };
      window.localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(compact));
      if (notifySync) {
        notifyLocalModuleMutated(ANNOUNCEMENTS_STORAGE_KEY);
      }
      window.dispatchEvent(new CustomEvent(ANNOUNCEMENTS_UPDATED_EVENT, { detail: compact }));
    } catch {
      // Ignore quota errors
    }
  }
  return normalized;
}

export async function fetchServerAnnouncements(): Promise<BakeryAnnouncementsState | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch(`/api/announcements?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const remote = normalizeAnnouncementsState(data);
    const local = readLocalAnnouncementsState();
    const merged = mergeAnnouncementsStates(local, remote);
    writeLocalAnnouncementsState(merged, false);
    return merged;
  } catch {
    return null;
  }
}

export async function pushServerAnnouncements(
  state: BakeryAnnouncementsState,
  adminTokenOrHeaders?: string | HeadersInit | null
): Promise<BakeryAnnouncementsState> {
  const savedLocal = writeLocalAnnouncementsState(state, true);
  if (typeof window === 'undefined') return savedLocal;
  try {
    let headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (typeof adminTokenOrHeaders === 'string' && adminTokenOrHeaders) {
      headers = { ...headers, 'X-Admin-Token': adminTokenOrHeaders };
    } else if (adminTokenOrHeaders && typeof adminTokenOrHeaders === 'object') {
      headers = { ...adminTokenOrHeaders, 'Content-Type': 'application/json' };
    }
    const res = await fetch('/api/announcements', {
      method: 'PUT',
      headers,
      credentials: 'include',
      body: JSON.stringify(savedLocal),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.announcements) {
        const merged = mergeAnnouncementsStates(
          savedLocal,
          normalizeAnnouncementsState(data.announcements)
        );
        return writeLocalAnnouncementsState(merged, false);
      }
    }
  } catch {
    // Offline fallback already saved to localStorage
  }
  return savedLocal;
}

export async function publishCharacterReleaseNotice(params: {
  id?: string;
  characterId: string;
  characterName: string;
  characterTitle?: string;
  characterAvatar?: string;
  tags?: string[];
  badge?: string;
  message?: string;
  adminToken?: string | HeadersInit | null;
}): Promise<{ notice: CharacterReleaseNotice; state: BakeryAnnouncementsState }> {
  const now = Date.now();
  const local = readLocalAnnouncementsState();
  const existing = params.id
    ? local.charNotices.find((c) => c.id === params.id)
    : local.charNotices.find((c) => c.characterId === params.characterId);

  const notice: CharacterReleaseNotice = {
    id: existing?.id || params.id || `char-notice-${params.characterId || now}-${now}`,
    characterId: params.characterId,
    characterName: params.characterName.trim() || 'Nhân vật mới',
    characterTitle: (params.characterTitle || '').trim(),
    characterAvatar: (params.characterAvatar || '🧁').trim() || '🧁',
    tags: Array.isArray(params.tags) ? params.tags.slice(0, 8) : [],
    badge: (params.badge || 'Char Mới Ra Lò').trim() || 'Char Mới Ra Lò',
    message:
      (params.message || '').trim() ||
      `Nhân vật mới "${params.characterName.trim()}" vừa được Chủ Tiệm đăng tải lên cả Web và App! Ghé trò chuyện ngay nhé ✨`,
    dateLabel: formatVnDateLabel(now),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const nextCharNotices = [
    notice,
    ...local.charNotices.filter((c) => c.id !== notice.id),
  ].slice(0, 60);

  const nextState: BakeryAnnouncementsState = {
    ...local,
    charNotices: nextCharNotices,
    deletedCharNoticeIds: local.deletedCharNoticeIds.filter((id) => id !== notice.id),
    updatedAt: now,
  };

  const synced = await pushServerAnnouncements(nextState, params.adminToken);
  return { notice, state: synced };
}

export async function deleteCharacterReleaseNotice(
  noticeId: string,
  adminToken?: string | HeadersInit | null
): Promise<BakeryAnnouncementsState> {
  const now = Date.now();
  const local = readLocalAnnouncementsState();
  const nextState: BakeryAnnouncementsState = {
    ...local,
    charNotices: local.charNotices.filter((c) => c.id !== noticeId),
    deletedCharNoticeIds: Array.from(new Set([...local.deletedCharNoticeIds, noticeId])),
    updatedAt: now,
  };
  return pushServerAnnouncements(nextState, adminToken);
}

export async function publishOwnerAppNotice(params: {
  id?: string;
  title: string;
  versionLabel?: string;
  badge?: string;
  highlights: string[];
  adminToken?: string | HeadersInit | null;
}): Promise<{ notice: OwnerAppNotice; state: BakeryAnnouncementsState }> {
  const now = Date.now();
  const local = readLocalAnnouncementsState();
  const existing = params.id ? local.ownerNotices.find((n) => n.id === params.id) : undefined;

  const cleanHighlights = params.highlights
    .map((line) => line.trim())
    .filter(Boolean);

  const notice: OwnerAppNotice = {
    id: existing?.id || params.id || `owner-notice-${now}`,
    title: params.title.trim() || 'Thông báo chỉnh sửa Web & App',
    versionLabel: (params.versionLabel || 'Bảng Tin Chủ Tiệm').trim() || 'Bảng Tin Chủ Tiệm',
    badge: (params.badge || 'Cập nhật Web & App').trim() || 'Cập nhật Web & App',
    highlights:
      cleanHighlights.length > 0
        ? cleanHighlights
        : ['Đã cập nhật chỉnh sửa mới trên cả Web và App.'],
    dateLabel: formatVnDateLabel(now),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const nextOwnerNotices = [
    notice,
    ...local.ownerNotices.filter((n) => n.id !== notice.id),
  ].slice(0, 60);

  const nextState: BakeryAnnouncementsState = {
    ...local,
    ownerNotices: nextOwnerNotices,
    deletedOwnerNoticeIds: local.deletedOwnerNoticeIds.filter((id) => id !== notice.id),
    updatedAt: now,
  };

  const synced = await pushServerAnnouncements(nextState, params.adminToken);
  return { notice, state: synced };
}

export async function deleteOwnerAppNotice(
  noticeId: string,
  adminToken?: string | HeadersInit | null
): Promise<BakeryAnnouncementsState> {
  const now = Date.now();
  const local = readLocalAnnouncementsState();
  const nextState: BakeryAnnouncementsState = {
    ...local,
    ownerNotices: local.ownerNotices.filter((n) => n.id !== noticeId),
    deletedOwnerNoticeIds: Array.from(new Set([...local.deletedOwnerNoticeIds, noticeId])),
    updatedAt: now,
  };
  return pushServerAnnouncements(nextState, adminToken);
}

export async function clearOldCharacterNotices(
  idsToDelete: string[],
  adminToken?: string | HeadersInit | null
): Promise<BakeryAnnouncementsState> {
  const cleanIds = idsToDelete.map((id) => id.trim()).filter(Boolean);
  const local = readLocalAnnouncementsState();
  if (cleanIds.length === 0) return local;
  const now = Date.now();
  const delSet = new Set(cleanIds);
  const nextState: BakeryAnnouncementsState = {
    ...local,
    charNotices: local.charNotices.filter((c) => !delSet.has(c.id)),
    deletedCharNoticeIds: Array.from(new Set([...local.deletedCharNoticeIds, ...cleanIds])).slice(-500),
    updatedAt: now,
  };
  return pushServerAnnouncements(nextState, adminToken);
}

export async function clearOldOwnerNotices(
  keepLatestCount = 1,
  adminToken?: string | HeadersInit | null
): Promise<BakeryAnnouncementsState> {
  const now = Date.now();
  const local = readLocalAnnouncementsState();
  const sorted = [...local.ownerNotices].sort((a, b) => b.updatedAt - a.updatedAt);
  const kept = keepLatestCount > 0 ? sorted.slice(0, keepLatestCount) : [];
  const removedIds = sorted.slice(Math.max(0, keepLatestCount)).map((n) => n.id);
  if (removedIds.length === 0) return local;
  const nextState: BakeryAnnouncementsState = {
    ...local,
    ownerNotices: kept,
    deletedOwnerNoticeIds: Array.from(new Set([...local.deletedOwnerNoticeIds, ...removedIds])).slice(-500),
    updatedAt: now,
  };
  return pushServerAnnouncements(nextState, adminToken);
}

export async function dismissReleaseHistoryVersions(
  versionsToHide: string[],
  syncToServer = false,
  adminToken?: string | HeadersInit | null
): Promise<BakeryAnnouncementsState> {
  const cleanVersions = versionsToHide.map((v) => v.trim()).filter(Boolean);
  const local = readLocalAnnouncementsState();
  if (cleanVersions.length === 0) return local;
  const now = Date.now();
  const mergedDismissed = Array.from(
    new Set([...(local.dismissedReleaseVersions || []), ...cleanVersions])
  ).slice(-1000);
  writeStickyDismissedReleases(mergedDismissed);
  const nextState: BakeryAnnouncementsState = {
    ...local,
    dismissedReleaseVersions: mergedDismissed,
    updatedAt: now,
  };
  if (syncToServer) {
    return pushServerAnnouncements(nextState, adminToken);
  }
  return writeLocalAnnouncementsState(nextState, true);
}

export async function updateAnnouncementsAutoClearSettings(params: {
  autoClearOldUpdatesEnabled?: boolean;
  autoClearOldOwnerNoticesEnabled?: boolean;
  syncToServer?: boolean;
  adminToken?: string | HeadersInit | null;
}): Promise<BakeryAnnouncementsState> {
  const now = Date.now();
  const local = readLocalAnnouncementsState();
  const nextState: BakeryAnnouncementsState = {
    ...local,
    autoClearOldUpdatesEnabled:
      typeof params.autoClearOldUpdatesEnabled === 'boolean'
        ? params.autoClearOldUpdatesEnabled
        : local.autoClearOldUpdatesEnabled,
    autoClearOldOwnerNoticesEnabled:
      typeof params.autoClearOldOwnerNoticesEnabled === 'boolean'
        ? params.autoClearOldOwnerNoticesEnabled
        : local.autoClearOldOwnerNoticesEnabled,
    autoClearSettingsUpdatedAt: now,
    updatedAt: now,
  };
  if (params.syncToServer) {
    return pushServerAnnouncements(nextState, params.adminToken);
  }
  return writeLocalAnnouncementsState(nextState, true);
}

