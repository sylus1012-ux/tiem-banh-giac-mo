import type {
  AppSettings,
  DeviceUserAccount,
  DeviceUserAccountStore,
  EntertainmentState,
} from '../types';
import {
  DEFAULT_CANDY_BALANCES,
  DEFAULT_DREAM_BALANCES,
  DEFAULT_STAR_BALANCES,
} from '../components/KonpeitoIcon';
import { getLocalDateKey } from './dateKey';
import { getCheckInMonthKey } from '../data/entertainmentData';
import {
  mergePastryCategoriesStates,
  normalizePastryCategoriesState,
} from '../data/pastryCategoriesData';
import {
  mergeHiddenRecipeBookStates,
  normalizeHiddenRecipeBookState,
} from './hiddenRecipeBookStore';
import { mergeMovieLists, normalizeEntertainmentState, sanitizeIdList } from '../services/db';

export const REALTIME_SYNC_CHANNEL_NAME = 'tbgm_realtime_sync_v1';
export const LOCAL_MODULES_SYNCED_EVENT = 'tbgm-local-modules-synced';
export const OWNER_SYNC_TS_STORAGE_KEY = 'tbgm_owner_sync_ts_v1';

export const ALLOWLISTED_LOCAL_MODULE_KEYS = [
  'tbgm_sweet_corner_v1',
  'tbgm_daily_activity_reset_v1',
  'tbgm_sweet_tea_lounge_v1',
  'tbgm_sweet_garden_v1',
  'tbgm_sweet_crepe_menu_v1',
  'tbgm_sweet_embroidery_v1',
  'tbgm_sweet_perfumes_v1',
  'tbgm_sweet_paper_boats_v1',
  'tbgm_sweet_bouquets_v1',
  'tbgm_sweet_keepsake_vault_v1',
  'tbgm_sweet_sticker_pages_v1',
  'tbgm_haunted_circus_daily_v1',
  'tbgm_haunted_street_notebook_v1',
  'tbgm_haunted_active_effect_v1',
  'tbgm_crystal_recipe_book_v1',
  'tbgm_char_catcher_best_v1',
  'tbgm_sweet_tea_music_favorites_v1',
  'tbgm_owner_private_diary_v1',
  'tbgm_owner_diary_theme_v1',
  'tbgm_owner_diary_texture_v1',
  'tbgm_owner_diary_unlimited_palette_v1',
  'tbgm_owner_diary_saved_palettes_v1',
  'tbgm_owner_diary_bg_collection_v1',
  'tbgm_owner_diary_bg_config_v1',
  'tbgm_owner_diary_idea_bank_v1',
  'tbgm_owner_diary_idea_timer_sec_v1',
  'tbgm_rainbow_candy_empire_v1',
  'tbgm_bakery_announcements_v1',
  'tbgm_permanent_tags_vault_v1',
  'tbgm_lovedream_studio_v1',
  'tbgm_lovedream_custom_outfit_cards_v2',
  'tbgm_lovedream_equipped_coord_v2',
  'tbgm_horror_badge_vault_v1',
  'tbgm_ggai_sweet_world_v1',
  'tbgm_scarlet_kingdom_v1',
  'tbgm_scarlet_economy_v1',
  'tbgm_char_hover_fx_mode_v1',
  'tbgm_bakery_recipe_book_v1',
  'tbgm_starlight_kitchen_v1',
  'tbgm_private_sweet_mg_v1_nhat-ky-chu-tiem',
  'tbgm_private_sweet_mg_v1_de-quoc-keo-cau-vong',
  'tbgm_private_sweet_mg_v1_rung-nam-pha-le',
  'tbgm_garden_weather_journal_v1',
  'tbgm_sweet_mailbox_v1',
  'tbgm_pokemon_ultimate_world_v1',
  'tbgm_pokemon_15_maps_v1',
  'tbgm_owner_50_hub_v1',
  'tbgm_haunted_50_hub_v1',
  'tbgm_pastry_minigame_best_v1',
  'tbgm_christmas_event_v1',
  'tbgm_coin_grind_hub_v1',
  'tbgm_pastry_categories_v1',
  'tbgm_hidden_recipe_book_v1',
] as const;

const ALLOWLISTED_LOCAL_MODULE_SET = new Set<string>(ALLOWLISTED_LOCAL_MODULE_KEYS);

const TAB_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function getSyncTabId(): string {
  return TAB_ID;
}

export type SyncSignalKind =
  | 'entertainment'
  | 'settings'
  | 'accounts'
  | 'local-module'
  | 'catalog'
  | 'full-sync';

export interface SyncSignalMessage {
  kind: SyncSignalKind;
  key?: string;
  sourceTabId: string;
  sentAt: number;
}

let sharedChannel: BroadcastChannel | null = null;
function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!sharedChannel) {
    try {
      sharedChannel = new BroadcastChannel(REALTIME_SYNC_CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return sharedChannel;
}

export function broadcastSyncSignal(kind: SyncSignalKind, key?: string): void {
  const ch = getChannel();
  if (!ch) return;
  try {
    const msg: SyncSignalMessage = {
      kind,
      key,
      sourceTabId: TAB_ID,
      sentAt: Date.now(),
    };
    ch.postMessage(msg);
  } catch {
    // Ignore channel errors
  }
}

export function subscribeSyncSignals(cb: (msg: SyncSignalMessage) => void): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const handler = (ev: MessageEvent) => {
    const data = ev.data as Partial<SyncSignalMessage> | null;
    if (!data || typeof data !== 'object' || data.sourceTabId === TAB_ID) return;
    if (typeof data.kind !== 'string') return;
    cb(data as SyncSignalMessage);
  };
  ch.addEventListener('message', handler);
  return () => {
    ch.removeEventListener('message', handler);
  };
}

let isApplyingExternalLocalModule = false;

export function withExternalLocalModuleSync(fn: () => void): void {
  isApplyingExternalLocalModule = true;
  try {
    fn();
  } finally {
    isApplyingExternalLocalModule = false;
  }
}

export function isExternalLocalModuleSyncing(): boolean {
  return isApplyingExternalLocalModule;
}

let ownerSyncModeActive = false;

export function setOwnerSyncModeActive(active: boolean): void {
  ownerSyncModeActive = active;
}

export function isOwnerSyncModeActive(): boolean {
  return ownerSyncModeActive;
}

export function getOwnerSyncTimestamp(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = Number(window.localStorage.getItem(OWNER_SYNC_TS_STORAGE_KEY) || 0);
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  } catch {
    return 0;
  }
}

export function clearOwnerSyncTimestamp(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(OWNER_SYNC_TS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function touchOwnerSyncTimestamp(ts = Date.now()): number {
  const clean = Math.max(getOwnerSyncTimestamp(), Math.floor(ts));
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(OWNER_SYNC_TS_STORAGE_KEY, String(clean));
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}

export function setOwnerSyncTimestampExact(ts: number): void {
  if (typeof window === 'undefined' || !Number.isFinite(ts) || ts <= 0) return;
  try {
    window.localStorage.setItem(OWNER_SYNC_TS_STORAGE_KEY, String(Math.floor(ts)));
  } catch {
    // Ignore storage quota errors
  }
}

export function notifyLocalModuleMutated(key: string): void {
  if (typeof window === 'undefined' || isApplyingExternalLocalModule) return;
  if (!ALLOWLISTED_LOCAL_MODULE_SET.has(key)) return;
  // Never let Guest-mode actions stamp a fresh owner sync timestamp that could outrank server/cloud backups
  if (ownerSyncModeActive) {
    touchOwnerSyncTimestamp();
  }
  broadcastSyncSignal('local-module', key);
  window.dispatchEvent(
    new CustomEvent(LOCAL_MODULES_SYNCED_EVENT, { detail: { key, internalMutation: true } })
  );
}

export function dispatchExternalLocalModulesSynced(keys: string[]): void {
  if (typeof window === 'undefined' || keys.length === 0) return;
  withExternalLocalModuleSync(() => {
    for (const key of keys) {
      window.dispatchEvent(
        new CustomEvent(LOCAL_MODULES_SYNCED_EVENT, { detail: { key, internalMutation: false } })
      );
      if (key === 'tbgm_sweet_garden_v1') {
        window.dispatchEvent(new CustomEvent('tbgm:sweet-garden-updated'));
      } else if (key === 'tbgm_daily_activity_reset_v1') {
        window.dispatchEvent(new CustomEvent('tbgm-daily-reset-updated'));
      } else if (key === 'tbgm_bakery_announcements_v1') {
        window.dispatchEvent(new CustomEvent('tbgm:announcements-updated'));
      } else if (key === 'tbgm_sweet_mailbox_v1') {
        window.dispatchEvent(new CustomEvent('tbgm:sweet-mailbox-updated'));
      } else if (key === 'tbgm_pastry_categories_v1') {
        window.dispatchEvent(new CustomEvent('tbgm:pastry-categories-updated'));
      } else if (key === 'tbgm_hidden_recipe_book_v1') {
        window.dispatchEvent(new CustomEvent('tbgm:hidden-recipe-book-updated'));
      }
    }
  });
}

export function readLocalModulesSnapshot(): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof window === 'undefined') return out;
  try {
    for (const key of ALLOWLISTED_LOCAL_MODULE_KEYS) {
      const val = window.localStorage.getItem(key);
      if (typeof val === 'string' && val.length > 0 && val.length <= 512_000) {
        out[key] = val;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return out;
}

function mergeArrayById<T extends { id?: string } = Record<string, unknown>>(
  a: T[] | unknown,
  b: T[] | unknown,
  maxLen = 200
): T[] {
  const listA = Array.isArray(a) ? (a as T[]) : [];
  const listB = Array.isArray(b) ? (b as T[]) : [];
  const map = new Map<string, T>();
  const noId: T[] = [];
  for (const item of [...listA, ...listB]) {
    if (!item || typeof item !== 'object') continue;
    const id = typeof item.id === 'string' ? item.id : '';
    if (id) {
      const prev = map.get(id);
      map.set(id, prev ? { ...prev, ...item } : item);
    } else {
      noId.push(item);
    }
  }
  return [...Array.from(map.values()), ...noId].slice(0, maxLen);
}

function mergeTwoLocalModuleValues(key: string, localRaw: string, remoteRaw: string, preferRemote: boolean): string {
  if (localRaw === remoteRaw) return localRaw;
  try {
    if (key === 'tbgm_char_catcher_best_v1') {
      const a = Number(localRaw) || 0;
      const b = Number(remoteRaw) || 0;
      return String(Math.max(a, b));
    }
    if (key === 'tbgm_haunted_active_effect_v1' || key === 'tbgm_char_hover_fx_mode_v1') {
      return preferRemote ? remoteRaw : localRaw;
    }

    const parsedLocal = JSON.parse(localRaw) as unknown;
    const parsedRemote = JSON.parse(remoteRaw) as unknown;

    if (Array.isArray(parsedLocal) && Array.isArray(parsedRemote)) {
      const merged = mergeArrayById(
        preferRemote ? parsedLocal : parsedRemote,
        preferRemote ? parsedRemote : parsedLocal,
        150
      );
      return JSON.stringify(merged);
    }

    if (
      !parsedLocal ||
      typeof parsedLocal !== 'object' ||
      !parsedRemote ||
      typeof parsedRemote !== 'object'
    ) {
      return preferRemote ? remoteRaw : localRaw;
    }

    const objA = parsedLocal as Record<string, unknown>;
    const objB = parsedRemote as Record<string, unknown>;
    const primary = preferRemote ? objB : objA;
    const secondary = preferRemote ? objA : objB;

    if (key === 'tbgm_daily_activity_reset_v1') {
      const todayKey = getLocalDateKey();
      const dateA = typeof objA.dateKey === 'string' ? objA.dateKey : '';
      const dateB = typeof objB.dateKey === 'string' ? objB.dateKey : '';
      if (dateA === todayKey && dateB === todayKey) {
        const cA = (objA.counts && typeof objA.counts === 'object' ? objA.counts : {}) as Record<string, number>;
        const cB = (objB.counts && typeof objB.counts === 'object' ? objB.counts : {}) as Record<string, number>;
        const mergedCounts: Record<string, number> = {};
        for (const k of new Set([...Object.keys(cA), ...Object.keys(cB)])) {
          const val = Math.max(Number(cA[k]) || 0, Number(cB[k]) || 0);
          if (val > 0) mergedCounts[k] = val;
        }
        return JSON.stringify({ dateKey: todayKey, counts: mergedCounts });
      }
      if (dateB === todayKey) return remoteRaw;
      if (dateA === todayKey) return localRaw;
      return preferRemote ? remoteRaw : localRaw;
    }

    if (key === 'tbgm_pastry_categories_v1') {
      const merged = mergePastryCategoriesStates(
        normalizePastryCategoriesState(objA),
        normalizePastryCategoriesState(objB),
        preferRemote
      );
      return JSON.stringify(merged);
    }

    if (key === 'tbgm_hidden_recipe_book_v1') {
      const merged = mergeHiddenRecipeBookStates(
        normalizeHiddenRecipeBookState(objA),
        normalizeHiddenRecipeBookState(objB),
        preferRemote
      );
      return JSON.stringify(merged);
    }

    if (key === 'tbgm_sweet_corner_v1') {
      const mergedCharms: Record<string, number> = {};
      const ca = (objA.gachaCharmCounts || {}) as Record<string, number>;
      const cb = (objB.gachaCharmCounts || {}) as Record<string, number>;
      for (const k of new Set([...Object.keys(ca), ...Object.keys(cb)])) {
        mergedCharms[k] = Math.max(Number(ca[k]) || 0, Number(cb[k]) || 0);
      }
      const bestMemA = typeof objA.bestMemoryMoves === 'number' ? objA.bestMemoryMoves : null;
      const bestMemB = typeof objB.bestMemoryMoves === 'number' ? objB.bestMemoryMoves : null;
      const bestMem =
        bestMemA !== null && bestMemB !== null
          ? Math.min(bestMemA, bestMemB)
          : bestMemA ?? bestMemB;

      return JSON.stringify({
        ...secondary,
        ...primary,
        fortunes: mergeArrayById(secondary.fortunes, primary.fortunes, 200),
        wishStars: mergeArrayById(secondary.wishStars, primary.wishStars, 200),
        clawPlushieIds: Array.from(
          new Set([
            ...(Array.isArray(objA.clawPlushieIds) ? objA.clawPlushieIds : []),
            ...(Array.isArray(objB.clawPlushieIds) ? objB.clawPlushieIds : []),
          ])
        ),
        letters: mergeArrayById(secondary.letters, primary.letters, 200),
        cakes: mergeArrayById(secondary.cakes, primary.cakes, 200),
        loveMatches: mergeArrayById(secondary.loveMatches, primary.loveMatches, 200),
        totalPops: Math.max(Number(objA.totalPops) || 0, Number(objB.totalPops) || 0),
        mochiSquishes: Math.max(Number(objA.mochiSquishes) || 0, Number(objB.mochiSquishes) || 0),
        bestMemoryMoves: bestMem,
        bestMeteorScore: Math.max(Number(objA.bestMeteorScore) || 0, Number(objB.bestMeteorScore) || 0),
        customWheelItems: Array.from(
          new Set([
            ...(Array.isArray(objA.customWheelItems) ? objA.customWheelItems : []),
            ...(Array.isArray(objB.customWheelItems) ? objB.customWheelItems : []),
          ])
        ),
        moodFlowers: mergeArrayById(secondary.moodFlowers, primary.moodFlowers, 200),
        gachaCharmCounts: mergedCharms,
        brewedTeaCount: Math.max(Number(objA.brewedTeaCount) || 0, Number(objB.brewedTeaCount) || 0),
        hugCount: Math.max(Number(objA.hugCount) || 0, Number(objB.hugCount) || 0),
        chocolateFortunes: mergeArrayById(secondary.chocolateFortunes, primary.chocolateFortunes, 200),
        festivalLanterns: mergeArrayById(secondary.festivalLanterns, primary.festivalLanterns, 200),
        craftedChocolates: mergeArrayById(secondary.craftedChocolates, primary.craftedChocolates, 200),
        noelOrnaments: Array.from(
          new Set([
            ...(Array.isArray(objA.noelOrnaments) ? objA.noelOrnaments : []),
            ...(Array.isArray(objB.noelOrnaments) ? objB.noelOrnaments : []),
          ])
        ),
        noelAdventOpened: Array.from(
          new Set([
            ...(Array.isArray(objA.noelAdventOpened) ? objA.noelAdventOpened : []),
            ...(Array.isArray(objB.noelAdventOpened) ? objB.noelAdventOpened : []),
          ])
        ),
        valentineLocks: mergeArrayById(secondary.valentineLocks, primary.valentineLocks, 200),
        halloweenCandies: Math.max(Number(objA.halloweenCandies) || 0, Number(objB.halloweenCandies) || 0),
        halloweenBrewCount: Math.max(Number(objA.halloweenBrewCount) || 0, Number(objB.halloweenBrewCount) || 0),
        halloweenSavedPumpkins: Math.max(
          Number(objA.halloweenSavedPumpkins) || 0,
          Number(objB.halloweenSavedPumpkins) || 0
        ),
        craftedGummies: mergeArrayById(secondary.craftedGummies, primary.craftedGummies, 200),
        gummySquishes: Math.max(Number(objA.gummySquishes) || 0, Number(objB.gummySquishes) || 0),
      });
    }

    if (key === 'tbgm_sweet_tea_lounge_v1') {
      const deletedIds = Array.from(
        new Set([
          'note-default-1',
          'note-default-2',
          ...(Array.isArray(objA.deletedNoteIds) ? (objA.deletedNoteIds as string[]) : []),
          ...(Array.isArray(objB.deletedNoteIds) ? (objB.deletedNoteIds as string[]) : []),
        ])
      );
      const deletedSet = new Set(deletedIds);
      const notes = mergeArrayById(secondary.guestbookNotes, primary.guestbookNotes, 50).filter(
        (n) => typeof n.id === 'string' && !deletedSet.has(n.id)
      );
      return JSON.stringify({
        ...secondary,
        ...primary,
        fortuneHistory: mergeArrayById(secondary.fortuneHistory, primary.fortuneHistory, 30),
        craftedDrinks: mergeArrayById(secondary.craftedDrinks, primary.craftedDrinks, 30),
        guestbookNotes: notes,
        deletedNoteIds: deletedIds,
        completedCardsCount: Math.max(
          Number(objA.completedCardsCount) || 0,
          Number(objB.completedCardsCount) || 0
        ),
        unlockedRecipeIds: Array.from(
          new Set([
            ...(Array.isArray(objA.unlockedRecipeIds) ? objA.unlockedRecipeIds : []),
            ...(Array.isArray(objB.unlockedRecipeIds) ? objB.unlockedRecipeIds : []),
          ])
        ),
      });
    }

    if (key === 'tbgm_sweet_garden_v1') {
      const affA = (objA.charAffection || {}) as Record<string, number>;
      const affB = (objB.charAffection || {}) as Record<string, number>;
      const mergedAff: Record<string, number> = {};
      for (const k of new Set([...Object.keys(affA), ...Object.keys(affB)])) {
        mergedAff[k] = Math.max(Number(affA[k]) || 0, Number(affB[k]) || 0);
      }
      return JSON.stringify({
        ...secondary,
        ...primary,
        friends: mergeArrayById(secondary.friends, primary.friends, 100),
        cakes: mergeArrayById(secondary.cakes, primary.cakes, 200),
        loveLetters: mergeArrayById(secondary.loveLetters, primary.loveLetters, 200),
        customCakes: mergeArrayById(secondary.customCakes, primary.customCakes, 100),
        charAffection: mergedAff,
        countdowns: mergeArrayById(secondary.countdowns, primary.countdowns, 100),
        wishes: mergeArrayById(secondary.wishes, primary.wishes, 200),
        moodEntries: {
          ...((secondary.moodEntries as Record<string, unknown>) || {}),
          ...((primary.moodEntries as Record<string, unknown>) || {}),
        },
        seenReceivedCakeIds: Array.from(
          new Set([
            ...(Array.isArray(objA.seenReceivedCakeIds) ? objA.seenReceivedCakeIds : []),
            ...(Array.isArray(objB.seenReceivedCakeIds) ? objB.seenReceivedCakeIds : []),
          ])
        ),
      });
    }

    if (key === 'tbgm_bakery_announcements_v1') {
      const delCharIds = Array.from(
        new Set([
          ...(Array.isArray(objA.deletedCharNoticeIds) ? (objA.deletedCharNoticeIds as string[]) : []),
          ...(Array.isArray(objB.deletedCharNoticeIds) ? (objB.deletedCharNoticeIds as string[]) : []),
        ])
      );
      const delOwnerIds = Array.from(
        new Set([
          ...(Array.isArray(objA.deletedOwnerNoticeIds) ? (objA.deletedOwnerNoticeIds as string[]) : []),
          ...(Array.isArray(objB.deletedOwnerNoticeIds) ? (objB.deletedOwnerNoticeIds as string[]) : []),
        ])
      );
      const stickyDismissed = (() => {
        if (typeof window === 'undefined') return [];
        try {
          const rawSticky = window.localStorage.getItem('tbgm_dismissed_releases_sticky_v1');
          const parsed = rawSticky ? JSON.parse(rawSticky) : [];
          return Array.isArray(parsed)
            ? parsed.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            : [];
        } catch {
          return [];
        }
      })();
      const dismissedReleaseVersions = Array.from(
        new Set([
          ...(Array.isArray(objA.dismissedReleaseVersions)
            ? (objA.dismissedReleaseVersions as string[]).filter((x) => typeof x === 'string' && x.trim().length > 0)
            : []),
          ...(Array.isArray(objB.dismissedReleaseVersions)
            ? (objB.dismissedReleaseVersions as string[]).filter((x) => typeof x === 'string' && x.trim().length > 0)
            : []),
          ...stickyDismissed,
        ])
      ).slice(-1000);
      const settingsTsA = Number(objA.autoClearSettingsUpdatedAt) || 0;
      const settingsTsB = Number(objB.autoClearSettingsUpdatedAt) || 0;
      const useSettingsA = settingsTsA !== settingsTsB ? settingsTsA > settingsTsB : !preferRemote;
      const autoClearOldUpdatesEnabled = useSettingsA
        ? typeof objA.autoClearOldUpdatesEnabled === 'boolean'
          ? objA.autoClearOldUpdatesEnabled
          : true
        : typeof objB.autoClearOldUpdatesEnabled === 'boolean'
          ? objB.autoClearOldUpdatesEnabled
          : true;
      const autoClearOldOwnerNoticesEnabled = useSettingsA
        ? Boolean(objA.autoClearOldOwnerNoticesEnabled)
        : Boolean(objB.autoClearOldOwnerNoticesEnabled);
      const autoClearSettingsUpdatedAt = Math.max(settingsTsA, settingsTsB);
      const delCharSet = new Set(delCharIds);
      const delOwnerSet = new Set(delOwnerIds);
      const charNotices = mergeArrayById<{ id?: string; updatedAt?: number }>(
        secondary.charNotices,
        primary.charNotices,
        60
      )
        .filter((c) => typeof c.id === 'string' && !delCharSet.has(c.id))
        .sort((x, y) => (Number(y.updatedAt) || 0) - (Number(x.updatedAt) || 0));
      const ownerNotices = mergeArrayById<{ id?: string; updatedAt?: number }>(
        secondary.ownerNotices,
        primary.ownerNotices,
        60
      )
        .filter((n) => typeof n.id === 'string' && !delOwnerSet.has(n.id))
        .sort((x, y) => (Number(y.updatedAt) || 0) - (Number(x.updatedAt) || 0));
      return JSON.stringify({
        charNotices,
        deletedCharNoticeIds: delCharIds,
        ownerNotices,
        deletedOwnerNoticeIds: delOwnerIds,
        dismissedReleaseVersions,
        autoClearOldUpdatesEnabled,
        autoClearOldOwnerNoticesEnabled,
        autoClearSettingsUpdatedAt,
        updatedAt: Math.max(Number(objA.updatedAt) || 0, Number(objB.updatedAt) || 0),
      });
    }

    if (key === 'tbgm_permanent_tags_vault_v1') {
      const tsA = Number(objA.updatedAt) || 0;
      const tsB = Number(objB.updatedAt) || 0;
      const tagsA = Array.isArray(objA.tags)
        ? (objA.tags as Array<{ id?: string; name?: string; icon?: string; color?: string; isGenre?: boolean }>)
        : [];
      const tagsB = Array.isArray(objB.tags)
        ? (objB.tags as Array<{ id?: string; name?: string; icon?: string; color?: string; isGenre?: boolean }>)
        : [];
      const chooseRemoteAsPrimary =
        tsB !== tsA ? tsB > tsA : tagsB.length !== tagsA.length ? tagsB.length > tagsA.length : preferRemote;
      const primaryVault = chooseRemoteAsPrimary ? objB : objA;
      const secondaryVault = chooseRemoteAsPrimary ? objA : objB;
      const primaryTags = chooseRemoteAsPrimary ? tagsB : tagsA;
      const secondaryTags = chooseRemoteAsPrimary ? tagsA : tagsB;
      const primaryActiveSet = new Set(
        primaryTags
          .map((t) => (t && typeof t.name === 'string' ? t.name.trim().toLowerCase() : ''))
          .filter(Boolean)
      );
      const primaryDelSet = new Set(
        Array.isArray(primaryVault.deletedTagNames)
          ? (primaryVault.deletedTagNames as string[])
              .map((n) => String(n).trim().toLowerCase())
              .filter(Boolean)
          : []
      );
      const secondaryDelList = Array.isArray(secondaryVault.deletedTagNames)
        ? (secondaryVault.deletedTagNames as string[])
            .map((n) => String(n).trim().toLowerCase())
            .filter(Boolean)
        : [];
      const mergedDelNames = Array.from(
        new Set([
          ...Array.from(primaryDelSet),
          ...secondaryDelList.filter((n) => !primaryActiveSet.has(n)),
        ])
      );
      const blockedSet = new Set([
        'bá đạo',
        'yandere',
        'tsundere',
        'kuudere',
        'dandere',
        'cold',
        'soft',
        'villain',
        'ceo',
        'oc',
        'anime world',
        ...mergedDelNames,
      ]);
      const seenNames = new Set<string>();
      const mergedTags: Array<{ id?: string; name?: string; icon?: string; color?: string; isGenre?: boolean }> = [];
      for (const item of [...primaryTags, ...secondaryTags]) {
        if (!item || typeof item !== 'object' || typeof item.name !== 'string') continue;
        const cleanName = item.name.trim();
        if (!cleanName) continue;
        const nameKey = cleanName.toLowerCase();
        if (blockedSet.has(nameKey) || seenNames.has(nameKey)) continue;
        seenNames.add(nameKey);
        mergedTags.push({ ...item, name: cleanName });
      }
      return JSON.stringify({
        tags: mergedTags,
        deletedTagNames: mergedDelNames,
        updatedAt: Math.max(tsA, tsB),
      });
    }

    if (key === 'tbgm_horror_badge_vault_v1') {
      const unlockA =
        objA.unlockedAtById && typeof objA.unlockedAtById === 'object'
          ? (objA.unlockedAtById as Record<string, number>)
          : {};
      const unlockB =
        objB.unlockedAtById && typeof objB.unlockedAtById === 'object'
          ? (objB.unlockedAtById as Record<string, number>)
          : {};
      const mergedUnlocks: Record<string, number> = {};
      for (const id of new Set([...Object.keys(unlockA), ...Object.keys(unlockB)])) {
        const tsA = Number(unlockA[id]);
        const tsB = Number(unlockB[id]);
        if (Number.isFinite(tsA) && tsA > 0 && Number.isFinite(tsB) && tsB > 0) {
          mergedUnlocks[id] = Math.min(tsA, tsB);
        } else if (Number.isFinite(tsA) && tsA > 0) {
          mergedUnlocks[id] = tsA;
        } else if (Number.isFinite(tsB) && tsB > 0) {
          mergedUnlocks[id] = tsB;
        }
      }

      const statsA =
        objA.stats && typeof objA.stats === 'object'
          ? (objA.stats as Record<string, number>)
          : {};
      const statsB =
        objB.stats && typeof objB.stats === 'object'
          ? (objB.stats as Record<string, number>)
          : {};
      const mergedStats: Record<string, number> = {};
      for (const sk of new Set([...Object.keys(statsA), ...Object.keys(statsB)])) {
        mergedStats[sk] = Math.max(Number(statsA[sk]) || 0, Number(statsB[sk]) || 0);
      }

      const primaryPins = Array.isArray(primary.pinnedBadgeIds)
        ? (primary.pinnedBadgeIds as string[]).filter((id) => Boolean(mergedUnlocks[id]))
        : [];
      const secondaryPins = Array.isArray(secondary.pinnedBadgeIds)
        ? (secondary.pinnedBadgeIds as string[]).filter((id) => Boolean(mergedUnlocks[id]))
        : [];
      const mergedPins = Array.from(new Set([...primaryPins, ...secondaryPins])).slice(0, 3);

      return JSON.stringify({
        unlockedAtById: mergedUnlocks,
        pinnedBadgeIds: mergedPins,
        stats: mergedStats,
        updatedAt: Math.max(Number(objA.updatedAt) || 0, Number(objB.updatedAt) || 0),
      });
    }

    if (key === 'tbgm_haunted_street_notebook_v1') {
      const mergedDiscovered = Array.from(
        new Set([
          ...(Array.isArray(objA.discoveredIds) ? (objA.discoveredIds as string[]) : []),
          ...(Array.isArray(objB.discoveredIds) ? (objB.discoveredIds as string[]) : []),
        ])
      ).slice(0, 120);
      return JSON.stringify({
        discoveredIds: mergedDiscovered,
        notes: mergeArrayById(secondary.notes, primary.notes, 30),
      });
    }

    if (key === 'tbgm_ggai_sweet_world_v1') {
      const tsA = Number(objA.updatedAt) || 0;
      const tsB = Number(objB.updatedAt) || 0;
      const useRemoteAsPrimary = tsB !== tsA ? tsB > tsA : preferRemote;
      const p = useRemoteAsPrimary ? objB : objA;
      const s = useRemoteAsPrimary ? objA : objB;
      const wP = (p.wallet && typeof p.wallet === 'object' ? p.wallet : {}) as Record<string, number>;
      const wS = (s.wallet && typeof s.wallet === 'object' ? s.wallet : {}) as Record<string, number>;
      const unionStr = (k: string, maxLen = 120) =>
        Array.from(
          new Set([
            ...(Array.isArray(p[k]) ? (p[k] as string[]) : []),
            ...(Array.isArray(s[k]) ? (s[k] as string[]) : []),
          ])
        ).slice(0, maxLen);

      return JSON.stringify({
        ...s,
        ...p,
        wallet: {
          sweetCoins: Math.max(Number(wP.sweetCoins) || 0, Number(wS.sweetCoins) || 0),
          loveHearts: Math.max(Number(wP.loveHearts) || 0, Number(wS.loveHearts) || 0),
          luckyTickets: Math.max(Number(wP.luckyTickets) || 0, Number(wS.luckyTickets) || 0),
          starPoints: Math.max(Number(wP.starPoints) || 0, Number(wS.starPoints) || 0),
          eventPoints: Math.max(Number(wP.eventPoints) || 0, Number(wS.eventPoints) || 0),
        },
        luckyBearIds: unionStr('luckyBearIds'),
        savedLoveLetters: unionStr('savedLoveLetters'),
        drawnTarotIds: unionStr('drawnTarotIds'),
        candyIds: unionStr('candyIds'),
        bunnyIds: unionStr('bunnyIds'),
        flowerIds: unionStr('flowerIds'),
        chatbotCardIds: unionStr('chatbotCardIds'),
        unlockedStickerIds: unionStr('unlockedStickerIds'),
        unlockedPostcardIds: unionStr('unlockedPostcardIds'),
        claimedAchievementIds: unionStr('claimedAchievementIds'),
        ownedShopItemIds: unionStr('ownedShopItemIds'),
        savedTeddies: mergeArrayById(s.savedTeddies, p.savedTeddies, 20),
        savedCakes: mergeArrayById(s.savedCakes, p.savedCakes, 20),
        savedMoodboards: mergeArrayById(s.savedMoodboards, p.savedMoodboards, 20),
        pets: mergeArrayById(s.pets, p.pets, 30),
        updatedAt: Math.max(tsA, tsB),
      });
    }

    if (key === 'tbgm_sweet_mailbox_v1') {
      const tsA = typeof objA.updatedAt === 'string' ? Date.parse(objA.updatedAt) || 0 : Number(objA.updatedAt) || 0;
      const tsB = typeof objB.updatedAt === 'string' ? Date.parse(objB.updatedAt) || 0 : Number(objB.updatedAt) || 0;
      const useRemoteAsPrimary = tsB !== tsA ? tsB > tsA : preferRemote;
      const p = useRemoteAsPrimary ? objB : objA;
      const s = useRemoteAsPrimary ? objA : objB;
      return JSON.stringify({
        ...s,
        ...p,
        ideas: mergeArrayById(s.ideas, p.ideas, 300),
        charFeedbacks: mergeArrayById(s.charFeedbacks, p.charFeedbacks, 300),
        updatedAt: new Date(Math.max(tsA, tsB, Date.now())).toISOString(),
      });
    }

    if (key === 'tbgm_scarlet_kingdom_v1') {
      const tsA = Number(objA.updatedAt) || 0;
      const tsB = Number(objB.updatedAt) || 0;
      const useRemoteAsPrimary = tsB !== tsA ? tsB > tsA : preferRemote;
      const p = useRemoteAsPrimary ? objB : objA;
      const s = useRemoteAsPrimary ? objA : objB;
      const unionStr = (k: string, maxLen = 200) =>
        Array.from(
          new Set([
            ...(Array.isArray(p[k]) ? (p[k] as string[]) : []),
            ...(Array.isArray(s[k]) ? (s[k] as string[]) : []),
          ])
        ).slice(0, maxLen);

      const endingsP = (p.endingsByGameId && typeof p.endingsByGameId === 'object' ? p.endingsByGameId : {}) as Record<string, unknown>;
      const endingsS = (s.endingsByGameId && typeof s.endingsByGameId === 'object' ? s.endingsByGameId : {}) as Record<string, unknown>;
      const mergedEndings: Record<string, string[]> = {};
      for (const gid of new Set([...Object.keys(endingsP), ...Object.keys(endingsS)])) {
        const listP = Array.isArray(endingsP[gid]) ? (endingsP[gid] as string[]) : [];
        const listS = Array.isArray(endingsS[gid]) ? (endingsS[gid] as string[]) : [];
        mergedEndings[gid] = Array.from(new Set([...listP, ...listS]));
      }

      const runsP = (p.savedRunsByGameId && typeof p.savedRunsByGameId === 'object' ? p.savedRunsByGameId : {}) as Record<string, { savedAt?: number }>;
      const runsS = (s.savedRunsByGameId && typeof s.savedRunsByGameId === 'object' ? s.savedRunsByGameId : {}) as Record<string, { savedAt?: number }>;
      const mergedRuns: Record<string, unknown> = { ...runsS, ...runsP };
      for (const gid of new Set([...Object.keys(runsP), ...Object.keys(runsS)])) {
        const rP = runsP[gid];
        const rS = runsS[gid];
        if (rP && rS) {
          mergedRuns[gid] = (Number(rP.savedAt) || 0) >= (Number(rS.savedAt) || 0) ? rP : rS;
        }
      }

      const statsP = (p.stats && typeof p.stats === 'object' ? p.stats : {}) as Record<string, number>;
      const statsS = (s.stats && typeof s.stats === 'object' ? s.stats : {}) as Record<string, number>;

      return JSON.stringify({
        ...s,
        ...p,
        horrorCoins: Math.max(Number(p.horrorCoins) || 0, Number(s.horrorCoins) || 0),
        soulShards: Math.max(Number(p.soulShards) || 0, Number(s.soulShards) || 0),
        level: Math.max(Number(p.level) || 1, Number(s.level) || 1),
        exp: Math.max(Number(p.exp) || 0, Number(s.exp) || 0),
        rankScore: Math.max(Number(p.rankScore) || 0, Number(s.rankScore) || 0),
        ownedShopItemIds: unionStr('ownedShopItemIds', 60),
        completedGameIds: unionStr('completedGameIds', 130),
        unlockedBadgeIds: unionStr('unlockedBadgeIds', 150),
        claimedAchievementIds: unionStr('claimedAchievementIds', 40),
        endingsByGameId: mergedEndings,
        savedRunsByGameId: mergedRuns,
        recentHistory: mergeArrayById(s.recentHistory, p.recentHistory, 30),
        stats: {
          totalPlays: Math.max(Number(statsP.totalPlays) || 0, Number(statsS.totalPlays) || 0),
          nightmareWins: Math.max(Number(statsP.nightmareWins) || 0, Number(statsS.nightmareWins) || 0),
          chatTurnsCount: Math.max(Number(statsP.chatTurnsCount) || 0, Number(statsS.chatTurnsCount) || 0),
        },
        updatedAt: Math.max(tsA, tsB),
      });
    }

    if (key === 'tbgm_scarlet_economy_v1') {
      const tsA = Number(objA.updatedAt) || 0;
      const tsB = Number(objB.updatedAt) || 0;
      const useRemoteAsPrimary = tsB !== tsA ? tsB > tsA : preferRemote;
      const p = useRemoteAsPrimary ? objB : objA;
      const s = useRemoteAsPrimary ? objA : objB;
      const unionStr = (k: string, maxLen = 500) =>
        Array.from(
          new Set([
            ...(Array.isArray(p[k]) ? (p[k] as string[]) : []),
            ...(Array.isArray(s[k]) ? (s[k] as string[]) : []),
          ])
        ).slice(0, maxLen);

      // Lossless Infinite Inventory merge: NEVER drop owned items across devices
      const invP = (p.inventory && typeof p.inventory === 'object' ? p.inventory : {}) as Record<string, Record<string, unknown>>;
      const invS = (s.inventory && typeof s.inventory === 'object' ? s.inventory : {}) as Record<string, Record<string, unknown>>;
      const mergedInv: Record<string, unknown> = {};
      for (const itemId of new Set([...Object.keys(invP), ...Object.keys(invS)])) {
        const rP = invP[itemId];
        const rS = invS[itemId];
        if (rP && !rS) {
          mergedInv[itemId] = rP;
        } else if (!rP && rS) {
          mergedInv[itemId] = rS;
        } else if (rP && rS) {
          const srcsP = Array.isArray(rP.sources) ? (rP.sources as string[]) : [];
          const srcsS = Array.isArray(rS.sources) ? (rS.sources as string[]) : [];
          mergedInv[itemId] = {
            ...rS,
            ...rP,
            quantity: Math.max(Number(rP.quantity) || 0, Number(rS.quantity) || 0),
            locked: Boolean(rP.locked || rS.locked),
            favorite: Boolean(rP.favorite || rS.favorite),
            firstAcquiredAt: Math.min(
              Number(rP.firstAcquiredAt) || Date.now(),
              Number(rS.firstAcquiredAt) || Date.now()
            ),
            lastAcquiredAt: Math.max(
              Number(rP.lastAcquiredAt) || 0,
              Number(rS.lastAcquiredAt) || 0
            ),
            sources: Array.from(new Set([...srcsP, ...srcsS])).slice(0, 6),
          };
        }
      }

      const statsP = (p.stats && typeof p.stats === 'object' ? p.stats : {}) as Record<string, number>;
      const statsS = (s.stats && typeof s.stats === 'object' ? s.stats : {}) as Record<string, number>;

      return JSON.stringify({
        ...s,
        ...p,
        eventTokens: Math.max(Number(p.eventTokens) || 0, Number(s.eventTokens) || 0),
        inventory: mergedInv,
        firstClearedGameIds: unionStr('firstClearedGameIds', 200),
        perfectClearedGameIds: unionStr('perfectClearedGameIds', 200),
        secretRewardKeys: unionStr('secretRewardKeys', 300),
        claimedEcoAchievementIds: unionStr('claimedEcoAchievementIds', 50),
        claimedEventIds: unionStr('claimedEventIds', 50),
        claimedCollectionIds: unionStr('claimedCollectionIds', 50),
        showcasedItemIds: unionStr('showcasedItemIds', 24),
        loadoutPresets: mergeArrayById(s.loadoutPresets, p.loadoutPresets, 12),
        filterPresets: mergeArrayById(s.filterPresets, p.filterPresets, 12),
        rewardHistory: mergeArrayById(s.rewardHistory, p.rewardHistory, 120),
        transactionHistory: mergeArrayById(s.transactionHistory, p.transactionHistory, 120),
        itemAuditLog: mergeArrayById(s.itemAuditLog, p.itemAuditLog, 120),
        levelUpHistory: mergeArrayById(s.levelUpHistory, p.levelUpHistory, 80),
        notifications: mergeArrayById(s.notifications, p.notifications, 60),
        stats: {
          totalItemsAcquired: Math.max(Number(statsP.totalItemsAcquired) || 0, Number(statsS.totalItemsAcquired) || 0),
          chestsOpened: Math.max(Number(statsP.chestsOpened) || 0, Number(statsS.chestsOpened) || 0),
          perfectClearsTotal: Math.max(Number(statsP.perfectClearsTotal) || 0, Number(statsS.perfectClearsTotal) || 0),
          secretsFoundTotal: Math.max(Number(statsP.secretsFoundTotal) || 0, Number(statsS.secretsFoundTotal) || 0),
          supportItemsUsed: Math.max(Number(statsP.supportItemsUsed) || 0, Number(statsS.supportItemsUsed) || 0),
        },
        updatedAt: Math.max(tsA, tsB),
      });
    }

    if (key.startsWith('tbgm_private_sweet_mg_v1_')) {
      const mgA = (
        objA.completedMinigames && typeof objA.completedMinigames === 'object'
          ? objA.completedMinigames
          : {}
      ) as Record<string, number>;
      const mgB = (
        objB.completedMinigames && typeof objB.completedMinigames === 'object'
          ? objB.completedMinigames
          : {}
      ) as Record<string, number>;
      const mergedMg: Record<string, number> = {};
      for (const k of new Set([...Object.keys(mgA), ...Object.keys(mgB)])) {
        const val = Math.max(Number(mgA[k]) || 0, Number(mgB[k]) || 0);
        if (val > 0) mergedMg[k] = val;
      }

      const mapA = (
        objA.exploredMaps && typeof objA.exploredMaps === 'object' ? objA.exploredMaps : {}
      ) as Record<string, number>;
      const mapB = (
        objB.exploredMaps && typeof objB.exploredMaps === 'object' ? objB.exploredMaps : {}
      ) as Record<string, number>;
      const mergedMaps: Record<string, number> = {};
      for (const k of new Set([...Object.keys(mapA), ...Object.keys(mapB)])) {
        const val = Math.max(Number(mapA[k]) || 0, Number(mapB[k]) || 0);
        if (val > 0) mergedMaps[k] = val;
      }

      return JSON.stringify({
        ...secondary,
        ...primary,
        completedMinigames: mergedMg,
        exploredMaps: mergedMaps,
      });
    }

    if (key === 'tbgm_pokemon_ultimate_world_v1') {
      const curA = (objA.currencies && typeof objA.currencies === 'object' ? objA.currencies : {}) as Record<string, number>;
      const curB = (objB.currencies && typeof objB.currencies === 'object' ? objB.currencies : {}) as Record<string, number>;
      const mergedCurrencies: Record<string, number> = {};
      for (const k of new Set([...Object.keys(curA), ...Object.keys(curB)])) {
        mergedCurrencies[k] = Math.max(Number(curA[k]) || 0, Number(curB[k]) || 0);
      }

      const expA = (objA.experiences && typeof objA.experiences === 'object' ? objA.experiences : {}) as Record<string, number>;
      const expB = (objB.experiences && typeof objB.experiences === 'object' ? objB.experiences : {}) as Record<string, number>;
      const mergedExperiences: Record<string, number> = {};
      for (const k of new Set([...Object.keys(expA), ...Object.keys(expB)])) {
        mergedExperiences[k] = Math.max(Number(expA[k]) || 0, Number(expB[k]) || 0);
      }

      const profA = (objA.profiles && typeof objA.profiles === 'object' ? objA.profiles : {}) as Record<string, Record<string, unknown>>;
      const profB = (objB.profiles && typeof objB.profiles === 'object' ? objB.profiles : {}) as Record<string, Record<string, unknown>>;
      const mergedProfiles: Record<string, unknown> = {};
      for (const code of new Set([...Object.keys(profA), ...Object.keys(profB)])) {
        const pA = profA[code];
        const pB = profB[code];
        if (pA && !pB) mergedProfiles[code] = pA;
        else if (!pA && pB) mergedProfiles[code] = pB;
        else if (pA && pB) {
          const playsA = Number(pA.totalPlays) || 0;
          const playsB = Number(pB.totalPlays) || 0;
          const base = playsB >= playsA ? pB : pA;
          mergedProfiles[code] = {
            ...pA,
            ...pB,
            ...base,
            level: Math.max(Number(pA.level) || 1, Number(pB.level) || 1),
            totalPlays: Math.max(playsA, playsB),
            totalCompletions: Math.max(Number(pA.totalCompletions) || 0, Number(pB.totalCompletions) || 0),
            highScore: Math.max(Number(pA.highScore) || 0, Number(pB.highScore) || 0),
            totalRewardsCount: Math.max(Number(pA.totalRewardsCount) || 0, Number(pB.totalRewardsCount) || 0),
            questCycle: Math.max(Number(pA.questCycle) || 1, Number(pB.questCycle) || 1),
          };
        }
      }

      const claimedAchievements = Array.from(
        new Set([
          ...(Array.isArray(objA.claimedAchievements) ? (objA.claimedAchievements as string[]) : []),
          ...(Array.isArray(objB.claimedAchievements) ? (objB.claimedAchievements as string[]) : []),
        ])
      );

      const visitedMapZones = Array.from(
        new Set([
          ...(Array.isArray(objA.visitedMapZones) ? (objA.visitedMapZones as string[]) : []),
          ...(Array.isArray(objB.visitedMapZones) ? (objB.visitedMapZones as string[]) : []),
        ])
      );

      const mergeCountRecord = (field: string): Record<string, number> => {
        const recA = (objA[field] && typeof objA[field] === 'object' ? objA[field] : {}) as Record<string, number>;
        const recB = (objB[field] && typeof objB[field] === 'object' ? objB[field] : {}) as Record<string, number>;
        const out: Record<string, number> = {};
        for (const k of new Set([...Object.keys(recA), ...Object.keys(recB)])) {
          out[k] = Math.max(Number(recA[k]) || 0, Number(recB[k]) || 0);
        }
        return out;
      };

      return JSON.stringify({
        ...secondary,
        ...primary,
        currencies: mergedCurrencies,
        experiences: mergedExperiences,
        profiles: mergedProfiles,
        history: mergeArrayById(secondary.history, primary.history, 250),
        claimedAchievements,
        visitedMapZones: visitedMapZones.length > 0 ? visitedMapZones : ['map-prism-plaza'],
        purchasedShopItems: mergeCountRecord('purchasedShopItems'),
        venueVisits: mergeCountRecord('venueVisits'),
        restaurantOrdersServed: Math.max(
          Number(objA.restaurantOrdersServed) || 0,
          Number(objB.restaurantOrdersServed) || 0
        ),
        parkBondScore: Math.max(Number(objA.parkBondScore) || 0, Number(objB.parkBondScore) || 0),
        amusementTicketsEarned: Math.max(
          Number(objA.amusementTicketsEarned) || 0,
          Number(objB.amusementTicketsEarned) || 0
        ),
      });
    }

    if (key === 'tbgm_pokemon_15_maps_v1') {
      const mapsA = (objA.maps && typeof objA.maps === 'object' ? objA.maps : {}) as Record<
        string,
        Record<string, unknown>
      >;
      const mapsB = (objB.maps && typeof objB.maps === 'object' ? objB.maps : {}) as Record<
        string,
        Record<string, unknown>
      >;
      const mergedMaps: Record<string, unknown> = {};
      for (const mapId of new Set([...Object.keys(mapsA), ...Object.keys(mapsB)])) {
        const mA = mapsA[mapId];
        const mB = mapsB[mapId];
        if (mA && !mB) mergedMaps[mapId] = mA;
        else if (!mA && mB) mergedMaps[mapId] = mB;
        else if (mA && mB) {
          const unionStr = (field: string): string[] =>
            Array.from(
              new Set([
                ...(Array.isArray(mA[field]) ? (mA[field] as string[]) : []),
                ...(Array.isArray(mB[field]) ? (mB[field] as string[]) : []),
              ])
            );
          const unionNum = (field: string): number[] =>
            Array.from(
              new Set([
                ...(Array.isArray(mA[field]) ? (mA[field] as number[]) : []),
                ...(Array.isArray(mB[field]) ? (mB[field] as number[]) : []),
              ])
            );
          mergedMaps[mapId] = {
            ...mA,
            ...mB,
            visitedSpotIds: unionStr('visitedSpotIds'),
            claimedRelicIds: unionStr('claimedRelicIds'),
            friendedPokemonIds: unionNum('friendedPokemonIds'),
            completedActionCount: Math.max(
              Number(mA.completedActionCount) || 0,
              Number(mB.completedActionCount) || 0
            ),
            shinyFoundCount: Math.max(
              Number(mA.shinyFoundCount) || 0,
              Number(mB.shinyFoundCount) || 0
            ),
          };
        }
      }
      return JSON.stringify({
        ...secondary,
        ...primary,
        maps: mergedMaps,
        totalExplorations: Math.max(
          Number(objA.totalExplorations) || 0,
          Number(objB.totalExplorations) || 0
        ),
        updatedAt: Math.max(Number(objA.updatedAt) || 0, Number(objB.updatedAt) || 0),
      });
    }

    if (key === 'tbgm_coin_grind_hub_v1') {
      const tsA = Number(objA.updatedAt) || 0;
      const tsB = Number(objB.updatedAt) || 0;
      const useRemoteAsPrimary = tsB !== tsA ? tsB > tsA : preferRemote;
      const p = useRemoteAsPrimary ? objB : objA;
      const s = useRemoteAsPrimary ? objA : objB;
      const mergeNumMap = (k: string) => {
        const mP = (p[k] && typeof p[k] === 'object' ? p[k] : {}) as Record<string, number>;
        const mS = (s[k] && typeof s[k] === 'object' ? s[k] : {}) as Record<string, number>;
        const out: Record<string, number> = {};
        for (const id of new Set([...Object.keys(mP), ...Object.keys(mS)])) {
          const val = Math.max(Number(mP[id]) || 0, Number(mS[id]) || 0);
          if (val > 0) out[id] = val;
        }
        return out;
      };
      const sameDayP = typeof p.missionProgressDate === 'string' ? p.missionProgressDate : '';
      const sameDayS = typeof s.missionProgressDate === 'string' ? s.missionProgressDate : '';
      const targetDate = sameDayP >= sameDayS ? sameDayP : sameDayS;
      const lifeP = (p.lifetimeEarned && typeof p.lifetimeEarned === 'object' ? p.lifetimeEarned : {}) as Record<string, number>;
      const lifeS = (s.lifetimeEarned && typeof s.lifetimeEarned === 'object' ? s.lifetimeEarned : {}) as Record<string, number>;
      const casP = (p.casinoStats && typeof p.casinoStats === 'object' ? p.casinoStats : {}) as Record<string, number>;
      const casS = (s.casinoStats && typeof s.casinoStats === 'object' ? s.casinoStats : {}) as Record<string, number>;

      return JSON.stringify({
        ...s,
        ...p,
        farmLevel: Math.max(Number(p.farmLevel) || 1, Number(s.farmLevel) || 1),
        totalFarmHarvests: Math.max(Number(p.totalFarmHarvests) || 0, Number(s.totalFarmHarvests) || 0),
        fishingRodTier: Math.max(Number(p.fishingRodTier) || 1, Number(s.fishingRodTier) || 1),
        fishCatchCounts: mergeNumMap('fishCatchCounts'),
        totalFishCaught: Math.max(Number(p.totalFishCaught) || 0, Number(s.totalFishCaught) || 0),
        bestFishStreak: Math.max(Number(p.bestFishStreak) || 0, Number(s.bestFishStreak) || 0),
        candyShopLevel: Math.max(Number(p.candyShopLevel) || 1, Number(s.candyShopLevel) || 1),
        candyOrdersServed: Math.max(Number(p.candyOrdersServed) || 0, Number(s.candyOrdersServed) || 0),
        candyBestStreak: Math.max(Number(p.candyBestStreak) || 0, Number(s.candyBestStreak) || 0),
        unlockedCandyIds: Array.from(
          new Set([
            ...(Array.isArray(p.unlockedCandyIds) ? (p.unlockedCandyIds as string[]) : []),
            ...(Array.isArray(s.unlockedCandyIds) ? (s.unlockedCandyIds as string[]) : []),
          ])
        ).slice(0, 60),
        casinoStats: {
          spins: Math.max(Number(casP.spins) || 0, Number(casS.spins) || 0),
          wins: Math.max(Number(casP.wins) || 0, Number(casS.wins) || 0),
          jackpots: Math.max(Number(casP.jackpots) || 0, Number(casS.jackpots) || 0),
          bestPayout: Math.max(Number(casP.bestPayout) || 0, Number(casS.bestPayout) || 0),
        },
        missionProgressDate: targetDate,
        missionCounts: sameDayP === sameDayS ? mergeNumMap('missionCounts') : (p.missionCounts || {}),
        missionClaimedCounts: sameDayP === sameDayS ? mergeNumMap('missionClaimedCounts') : (p.missionClaimedCounts || {}),
        dailyVisitedZones:
          sameDayP === sameDayS
            ? Array.from(
                new Set([
                  ...(Array.isArray(p.dailyVisitedZones) ? (p.dailyVisitedZones as string[]) : []),
                  ...(Array.isArray(s.dailyVisitedZones) ? (s.dailyVisitedZones as string[]) : []),
                ])
              )
            : p.dailyVisitedZones || [],
        lifetimeEarned: {
          dream: Math.max(Number(lifeP.dream) || 0, Number(lifeS.dream) || 0),
          candy: Math.max(Number(lifeP.candy) || 0, Number(lifeS.candy) || 0),
          star: Math.max(Number(lifeP.star) || 0, Number(lifeS.star) || 0),
          exp: Math.max(Number(lifeP.exp) || 0, Number(lifeS.exp) || 0),
        },
        recentRewardLog: mergeArrayById(s.recentRewardLog, p.recentRewardLog, 15),
        updatedAt: Math.max(tsA, tsB),
      });
    }

    if (key === 'tbgm_starlight_kitchen_v1') {
      const tsA = Number(objA.updatedAt) || 0;
      const tsB = Number(objB.updatedAt) || 0;
      const useRemoteAsPrimary = tsB !== tsA ? tsB > tsA : preferRemote;
      const p = useRemoteAsPrimary ? objB : objA;
      const s = useRemoteAsPrimary ? objA : objB;
      const unionStr = (k: string, maxLen = 600) =>
        Array.from(
          new Set([
            ...(Array.isArray(p[k]) ? (p[k] as string[]) : []),
            ...(Array.isArray(s[k]) ? (s[k] as string[]) : []),
          ])
        ).slice(0, maxLen);

      const mergeNumMap = (k: string) => {
        const mP = (p[k] && typeof p[k] === 'object' ? p[k] : {}) as Record<string, number>;
        const mS = (s[k] && typeof s[k] === 'object' ? s[k] : {}) as Record<string, number>;
        const out: Record<string, number> = {};
        for (const id of new Set([...Object.keys(mP), ...Object.keys(mS)])) {
          const val = Math.max(Number(mP[id]) || 0, Number(mS[id]) || 0);
          if (val > 0) out[id] = val;
        }
        return out;
      };

      const notesP = (
        p.unlockedGameNotes && typeof p.unlockedGameNotes === 'object' ? p.unlockedGameNotes : {}
      ) as Record<string, string>;
      const notesS = (
        s.unlockedGameNotes && typeof s.unlockedGameNotes === 'object' ? s.unlockedGameNotes : {}
      ) as Record<string, string>;

      return JSON.stringify({
        ...s,
        ...p,
        wallet: mergeNumMap('wallet'),
        playCountByGame: mergeNumMap('playCountByGame'),
        bestScoreByGame: mergeNumMap('bestScoreByGame'),
        completedGameIds: unionStr('completedGameIds', 500),
        unlockedByCurrencyIds: unionStr('unlockedByCurrencyIds', 500),
        pinnedUnlockedGameIds: unionStr('pinnedUnlockedGameIds', 200),
        unlockedGameNotes: { ...notesS, ...notesP },
        unlockJournalLog: mergeArrayById(s.unlockJournalLog, p.unlockJournalLog, 120),
        claimedQuestIds: unionStr('claimedQuestIds', 500),
        claimedAchievementIds: unionStr('claimedAchievementIds', 100),
        ownedShopItemIds: unionStr('ownedShopItemIds', 300),
        updatedAt: Math.max(tsA, tsB),
      });
    }

    if (key === 'tbgm_bakery_recipe_book_v1') {
      const delIds = Array.from(
        new Set([
          ...(Array.isArray(objA.deletedRecipeIds) ? (objA.deletedRecipeIds as string[]) : []),
          ...(Array.isArray(objB.deletedRecipeIds) ? (objB.deletedRecipeIds as string[]) : []),
        ])
      );
      const delSet = new Set(delIds);
      const mergedRecipes = mergeArrayById<{ id?: string; updatedAt?: number }>(
        secondary.recipes,
        primary.recipes,
        300
      ).filter((r) => typeof r.id === 'string' && !delSet.has(r.id));
      return JSON.stringify({
        ...secondary,
        ...primary,
        recipes: mergedRecipes,
        deletedRecipeIds: delIds,
        updatedAt: Math.max(Number(objA.updatedAt) || 0, Number(objB.updatedAt) || 0),
      });
    }

    return preferRemote ? remoteRaw : localRaw;
  } catch {
    return preferRemote ? remoteRaw : localRaw;
  }
}

export function applyMergedLocalModules(
  remoteModules: Record<string, unknown> | undefined | null,
  preferRemote: boolean
): string[] {
  if (typeof window === 'undefined' || !remoteModules || typeof remoteModules !== 'object') {
    return [];
  }
  const changedKeys: string[] = [];
  for (const [key, val] of Object.entries(remoteModules)) {
    if (!ALLOWLISTED_LOCAL_MODULE_SET.has(key) || typeof val !== 'string' || !val) continue;
    try {
      const localVal = window.localStorage.getItem(key);
      const nextVal = localVal
        ? mergeTwoLocalModuleValues(key, localVal, val, preferRemote)
        : val;
      if (nextVal !== localVal) {
        window.localStorage.setItem(key, nextVal);
        changedKeys.push(key);
      }
    } catch {
      // Ignore quota errors
    }
  }
  if (changedKeys.length > 0) {
    dispatchExternalLocalModulesSynced(changedKeys);
  }
  return changedKeys;
}

export function stripCatalogFieldsForOwnerSync(ent: EntertainmentState): Partial<EntertainmentState> {
  const {
    prompts: _prompts,
    deletedPromptIds: _deletedPromptIds,
    customCharacterImages: _customImgs,
    deletedCustomImageIds: _deletedImgs,
    musicTracks: _musicTracks,
    deletedPresetTrackIds: _deletedPresetTracks,
    deletedTrackIds: _deletedTracks,
    ...rest
  } = ent;
  return rest;
}

function mergeNumRecordMax(
  a?: Record<string, number>,
  b?: Record<string, number>
): Record<string, number> {
  const out: Record<string, number> = {};
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const k of keys) {
    const val = Math.max(Number(a?.[k]) || 0, Number(b?.[k]) || 0);
    if (val > 0) out[k] = val;
  }
  return out;
}

function sumCurrencyMap(map: unknown): number {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return 0;
  let total = 0;
  for (const val of Object.values(map as Record<string, unknown>)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      total += Math.floor(val);
    }
  }
  return total;
}

function getEntertainmentDreamSum(
  ent: Partial<EntertainmentState> | Record<string, unknown> | null | undefined
): number {
  if (!ent || typeof ent !== 'object') return 0;
  const rec = ent as Record<string, unknown>;
  const mapSum = sumCurrencyMap(rec.dreamBalances);
  if (mapSum > 0) return mapSum;
  return (
    Math.max(0, Number(rec.coins) || 0) +
    Math.max(0, Number(rec.konpeitoS) || 0) +
    Math.max(0, Number(rec.konpeitoSPlus) || 0)
  );
}

function getEntertainmentCandySum(
  ent: Partial<EntertainmentState> | Record<string, unknown> | null | undefined
): number {
  if (!ent || typeof ent !== 'object') return 0;
  const rec = ent as Record<string, unknown>;
  const mapSum = sumCurrencyMap(rec.candyBalances);
  if (mapSum > 0) return mapSum;
  return Math.max(0, Number(rec.secondaryHeartCoins) || 0);
}

function getEntertainmentStarSum(
  ent: Partial<EntertainmentState> | Record<string, unknown> | null | undefined
): number {
  if (!ent || typeof ent !== 'object') return 0;
  const rec = ent as Record<string, unknown>;
  return sumCurrencyMap(rec.starBalances);
}

function hasPositiveBalanceMap(map: unknown): boolean {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return false;
  for (const val of Object.values(map as Record<string, unknown>)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) return true;
  }
  return false;
}

export function hasAnyNonZeroCurrencyBalance(
  ent: Partial<EntertainmentState> | Record<string, unknown> | null | undefined
): boolean {
  if (!ent || typeof ent !== 'object') return false;
  const rec = ent as Record<string, unknown>;
  if ((Number(rec.coins) || 0) > 0) return true;
  if ((Number(rec.konpeitoS) || 0) > 0 || (Number(rec.konpeitoSPlus) || 0) > 0) return true;
  if ((Number(rec.secondaryHeartCoins) || 0) > 0) return true;
  return (
    hasPositiveBalanceMap(rec.dreamBalances) ||
    hasPositiveBalanceMap(rec.candyBalances) ||
    hasPositiveBalanceMap(rec.starBalances)
  );
}

export function hasMeaningfulOwnerEntertainment(
  ent: Partial<EntertainmentState> | Record<string, unknown> | null | undefined
): boolean {
  if (!ent || typeof ent !== 'object') return false;
  const rec = ent as Record<string, unknown>;
  if (hasAnyNonZeroCurrencyBalance(rec)) return true;
  if ((Number(rec.exp) || 0) > 250 || (Number(rec.level) || 1) > 10) return true;
  if (Array.isArray(rec.ownedPokemonIds) && rec.ownedPokemonIds.length > 0) return true;
  if (Array.isArray(rec.ownedAvatarFrames) && rec.ownedAvatarFrames.length > 1) return true;
  return false;
}

export function isWipedOrFreshGuestEntertainment(
  ent: Partial<EntertainmentState> | Record<string, unknown> | null | undefined
): boolean {
  if (!ent || typeof ent !== 'object') return true;
  const rec = ent as Record<string, unknown>;
  if (rec.guestCurrenciesZeroedV2 === true && !hasAnyNonZeroCurrencyBalance(rec)) {
    return true;
  }
  const noMoney = !hasAnyNonZeroCurrencyBalance(rec);
  const lowProgress = (Number(rec.exp) || 0) <= 200 && (Number(rec.level) || 1) <= 5;
  const noPokemon = !Array.isArray(rec.ownedPokemonIds) || rec.ownedPokemonIds.length === 0;
  return noMoney && lowProgress && noPokemon;
}

export function mergeOwnerEntertainment(
  localEnt: EntertainmentState,
  remoteEntRaw: Partial<EntertainmentState> | undefined | null,
  preferRemote: boolean
): EntertainmentState {
  if (!remoteEntRaw || typeof remoteEntRaw !== 'object') return localEnt;

  const remoteNormalized = normalizeEntertainmentState(remoteEntRaw);
  const localIsFreshGuest = isWipedOrFreshGuestEntertainment(localEnt);
  const remoteIsFreshGuest = isWipedOrFreshGuestEntertainment(remoteNormalized);
  const localHasRealData = hasMeaningfulOwnerEntertainment(localEnt);
  const remoteHasRealData = hasMeaningfulOwnerEntertainment(remoteNormalized);

  let effectivePreferRemote = preferRemote;
  if (localIsFreshGuest && remoteHasRealData) {
    effectivePreferRemote = true;
  } else if (remoteIsFreshGuest && localHasRealData) {
    effectivePreferRemote = false;
  }

  const primary = effectivePreferRemote ? remoteNormalized : localEnt;
  const secondary = effectivePreferRemote ? localEnt : remoteNormalized;

  // Monotonic progression + union collections
  const exp = Math.max(localEnt.exp || 0, remoteNormalized.exp || 0);
  const level = Math.max(localEnt.level || 1, remoteNormalized.level || 1);
  const ownedPokemonIds = Array.from(
    new Set([...(localEnt.ownedPokemonIds || []), ...(remoteNormalized.ownedPokemonIds || [])])
  ).sort((a, b) => a - b);
  const favoritePokemonIds = Array.from(
    new Set([
      ...(primary.favoritePokemonIds || []),
      ...(secondary.favoritePokemonIds || []),
    ])
  ).filter((id) => ownedPokemonIds.includes(id));

  // Spirits merge by id (keep highest progression + union accessories/skills)
  const spiritMap = new Map<string, (typeof localEnt.spirits)[number]>();
  for (const sp of [...(secondary.spirits || []), ...(primary.spirits || [])]) {
    if (!sp || typeof sp.id !== 'string') continue;
    const prev = spiritMap.get(sp.id);
    if (!prev) {
      spiritMap.set(sp.id, sp);
    } else {
      const winner =
        (sp.level || 1) > (prev.level || 1) ||
        ((sp.level || 1) === (prev.level || 1) && (sp.exp || 0) > (prev.exp || 0))
          ? sp
          : prev;
      spiritMap.set(sp.id, {
        ...prev,
        ...winner,
        skills: Array.from(new Set([...(prev.skills || []), ...(sp.skills || [])])),
        accessories: Array.from(new Set([...(prev.accessories || []), ...(sp.accessories || [])])),
        favorite: Boolean(prev.favorite || sp.favorite),
      });
    }
  }
  const mergedSpirits = Array.from(spiritMap.values());

  // Inventory: strictly authoritative by latest inventoryUpdatedAt (falling back to preferRemote)
  // so deleted/cleared/consumed items NEVER reappear from stale snapshots!
  const localInvTs =
    typeof localEnt.inventoryUpdatedAt === 'number' && Number.isFinite(localEnt.inventoryUpdatedAt)
      ? Math.floor(localEnt.inventoryUpdatedAt)
      : 0;
  const remoteInvTs =
    typeof remoteNormalized.inventoryUpdatedAt === 'number' &&
    Number.isFinite(remoteNormalized.inventoryUpdatedAt)
      ? Math.floor(remoteNormalized.inventoryUpdatedAt)
      : 0;
  const useRemoteInventory =
    remoteInvTs !== localInvTs ? remoteInvTs > localInvTs : effectivePreferRemote;
  const winningInventorySource = useRemoteInventory
    ? remoteNormalized.inventory || []
    : localEnt.inventory || [];
  const mergedInventory = winningInventorySource.filter(
    (i) => i && typeof i.id === 'string' && (i.quantity || 0) > 0
  );
  const mergedInventoryUpdatedAt = Math.max(localInvTs, remoteInvTs);

  // Pokemon notebook merge by id
  const notebookMap = new Map<string, NonNullable<typeof localEnt.pokemonNotebook>[number]>();
  for (const entry of [
    ...(secondary.pokemonNotebook || []),
    ...(primary.pokemonNotebook || []),
  ]) {
    if (entry && typeof entry.id === 'string') {
      const prev = notebookMap.get(entry.id);
      notebookMap.set(entry.id, prev ? { ...prev, ...entry } : entry);
    }
  }

  // Tarot notebook & level reward vault & custom milk teas
  const tarotMap = new Map<string, NonNullable<typeof localEnt.tarotNotebook>[number]>();
  for (const entry of [...(secondary.tarotNotebook || []), ...(primary.tarotNotebook || [])]) {
    if (entry && typeof entry.id === 'string') tarotMap.set(entry.id, entry);
  }

  const vaultMap = new Map<number, NonNullable<typeof localEnt.levelRewardVault>[number]>();
  for (const entry of [...(secondary.levelRewardVault || []), ...(primary.levelRewardVault || [])]) {
    if (entry && typeof entry.level === 'number') vaultMap.set(entry.level, entry);
  }

  const milkTeaMap = new Map<string, NonNullable<typeof localEnt.customMilkTeas>[number]>();
  for (const entry of [...(secondary.customMilkTeas || []), ...(primary.customMilkTeas || [])]) {
    if (entry && typeof entry.id === 'string') milkTeaMap.set(entry.id, entry);
  }

  const plushieNb = {
    ...(secondary.plushieNotebook || {}),
    ...(primary.plushieNotebook || {}),
  };
  for (const key of Object.keys(plushieNb)) {
    const a = secondary.plushieNotebook?.[key];
    const b = primary.plushieNotebook?.[key];
    if (a && b) {
      plushieNb[key] = {
        ...a,
        ...b,
        affection: Math.max(a.affection || 0, b.affection || 0),
        giftsGiven: Math.max(a.giftsGiven || 0, b.giftsGiven || 0),
        visitsCount: Math.max(a.visitsCount || 0, b.visitsCount || 0),
        unlockedAt: Math.min(a.unlockedAt || Date.now(), b.unlockedAt || Date.now()),
      };
    }
  }

  const memoryBadges: Record<string, number> = {
    ...(secondary.memoryBadges || {}),
    ...(primary.memoryBadges || {}),
  };

  // Merge checkedDaysByMonth monotonically
  const checkedDaysByMonth: Record<string, number[]> = {};
  const allMonthKeys = new Set([
    ...Object.keys(localEnt.checkedDaysByMonth || {}),
    ...Object.keys(remoteNormalized.checkedDaysByMonth || {}),
  ]);
  for (const mKey of allMonthKeys) {
    checkedDaysByMonth[mKey] = Array.from(
      new Set([
        ...(localEnt.checkedDaysByMonth?.[mKey] || []),
        ...(remoteNormalized.checkedDaysByMonth?.[mKey] || []),
      ])
    ).sort((a, b) => a - b);
  }

  const primaryDreamSum = getEntertainmentDreamSum(primary);
  const secondaryDreamSum = getEntertainmentDreamSum(secondary);
  const rescueSecondaryDream =
    secondaryDreamSum >= 500_000 && primaryDreamSum < secondaryDreamSum * 0.15;

  const primaryCandySum = getEntertainmentCandySum(primary);
  const secondaryCandySum = getEntertainmentCandySum(secondary);
  const rescueSecondaryCandy =
    secondaryCandySum >= 50_000 && primaryCandySum < secondaryCandySum * 0.15;

  const primaryStarSum = getEntertainmentStarSum(primary);
  const secondaryStarSum = getEntertainmentStarSum(secondary);
  const rescueSecondaryStar =
    secondaryStarSum >= 10_000 && primaryStarSum < secondaryStarSum * 0.15;

  const resolvedDreamBalances =
    (rescueSecondaryDream ? secondary.dreamBalances : primary.dreamBalances) || {
      ...DEFAULT_DREAM_BALANCES,
    };
  const resolvedCandyBalances =
    (rescueSecondaryCandy ? secondary.candyBalances : primary.candyBalances) || {
      ...DEFAULT_CANDY_BALANCES,
    };
  const resolvedStarBalances =
    (rescueSecondaryStar ? secondary.starBalances : primary.starBalances) || {
      ...DEFAULT_STAR_BALANCES,
    };

  const combined: EntertainmentState = {
    ...secondary,
    ...primary,
    // Keep catalog/music/prompt fields owned by dedicated endpoints untouched
    prompts: localEnt.prompts,
    deletedPromptIds: localEnt.deletedPromptIds,
    customCharacterImages: localEnt.customCharacterImages,
    deletedCustomImageIds: localEnt.deletedCustomImageIds,
    musicTracks: localEnt.musicTracks,
    deletedPresetTrackIds: localEnt.deletedPresetTrackIds,
    deletedTrackIds: localEnt.deletedTrackIds,
    favoriteTrackIds: Array.from(
      new Set([...(localEnt.favoriteTrackIds || []), ...(remoteNormalized.favoriteTrackIds || [])])
    ),

    // Balances & customization: take primary (latest real owner state) so spending works cleanly,
    // while guarding multi-million/billion owner vaults from stale small snapshots regardless of timestamp skew
    coins: rescueSecondaryDream
      ? (resolvedDreamBalances.A ?? secondary.coins)
      : (resolvedDreamBalances.A ?? primary.coins),
    konpeitoS: rescueSecondaryDream
      ? (resolvedDreamBalances.S ?? secondary.konpeitoS)
      : (resolvedDreamBalances.S ?? primary.konpeitoS),
    konpeitoSPlus: rescueSecondaryDream
      ? (resolvedDreamBalances['S+'] ?? secondary.konpeitoSPlus)
      : (resolvedDreamBalances['S+'] ?? primary.konpeitoSPlus),
    dreamBalances: resolvedDreamBalances,
    secondaryHeartCoins: rescueSecondaryCandy
      ? (resolvedCandyBalances.F ?? secondary.secondaryHeartCoins)
      : (resolvedCandyBalances.F ?? primary.secondaryHeartCoins),
    candyBalances: resolvedCandyBalances,
    starBalances: resolvedStarBalances,
    guestCurrenciesZeroedV2: false,
    exp,
    level,
    claimedLevelRewards: Array.from(
      new Set([
        ...(localEnt.claimedLevelRewards || []),
        ...(remoteNormalized.claimedLevelRewards || []),
      ])
    ).sort((a, b) => a - b),
    levelRewardVault: Array.from(vaultMap.values()).sort((a, b) => a.level - b.level),

    ownedAvatarFrames: Array.from(
      new Set([
        ...(localEnt.ownedAvatarFrames || []),
        ...(remoteNormalized.ownedAvatarFrames || []),
      ])
    ),
    equippedAvatarFrameId:
      primary.equippedAvatarFrameId ?? secondary.equippedAvatarFrameId ?? null,
    ...(() => {
      const now = new Date();
      const currentMonthKey = getCheckInMonthKey(now.getFullYear(), now.getMonth() + 1);
      const totalAllChecked = Object.values(checkedDaysByMonth).reduce(
        (sum, arr) => sum + arr.length,
        0
      );
      return {
        checkInMonth: currentMonthKey,
        checkedDaysByMonth,
        checkedDays: checkedDaysByMonth[currentMonthKey] || [],
        checkInStreak: Math.max(
          totalAllChecked,
          localEnt.checkInStreak || 0,
          remoteNormalized.checkInStreak || 0
        ),
      };
    })(),

    ownedPokemonIds,
    favoritePokemonIds,
    pokemonNotebook: Array.from(notebookMap.values()),
    pokemonWildCatchesTotal: Math.max(
      localEnt.pokemonWildCatchesTotal || 0,
      remoteNormalized.pokemonWildCatchesTotal || 0
    ),
    spirits: mergedSpirits,
    inventory: mergedInventory,
    inventoryUpdatedAt: mergedInventoryUpdatedAt,
    badges: Array.from(new Set([...(localEnt.badges || []), ...(remoteNormalized.badges || [])])),
    memoryBadges,
    caughtFish: mergeNumRecordMax(localEnt.caughtFish, remoteNormalized.caughtFish),
    collectedTarot: Array.from(
      new Set([...(localEnt.collectedTarot || []), ...(remoteNormalized.collectedTarot || [])])
    ),
    tarotNotebook: Array.from(tarotMap.values()),
    solvedCases: Array.from(
      new Set([...(localEnt.solvedCases || []), ...(remoteNormalized.solvedCases || [])])
    ),
    quizSolvedIds: Array.from(
      new Set([...(localEnt.quizSolvedIds || []), ...(remoteNormalized.quizSolvedIds || [])])
    ),
    ...(() => {
      const mergedDelTimestamps: Record<string, number> = {};
      for (const src of [localEnt.deletedMovieTimestamps, remoteNormalized.deletedMovieTimestamps]) {
        if (src && typeof src === 'object') {
          for (const [k, v] of Object.entries(src)) {
            if (typeof v === 'number' && Number.isFinite(v) && v > (mergedDelTimestamps[k] || 0)) {
              mergedDelTimestamps[k] = Math.floor(v);
            }
          }
        }
      }
      const primaryActiveMap = new Map<string, number>();
      (primary.movies || []).forEach((m, idx) => {
        if (m && typeof m.id === 'string' && m.id.trim()) {
          primaryActiveMap.set(
            m.id.trim(),
            typeof m.updatedAt === 'number' && m.updatedAt > 0 ? Math.floor(m.updatedAt) : 1000 - idx
          );
        }
      });
      const secondaryActiveMap = new Map<string, number>();
      (secondary.movies || []).forEach((m, idx) => {
        if (m && typeof m.id === 'string' && m.id.trim()) {
          secondaryActiveMap.set(
            m.id.trim(),
            typeof m.updatedAt === 'number' && m.updatedAt > 0 ? Math.floor(m.updatedAt) : 1000 - idx
          );
        }
      });

      const candidateDeleted = sanitizeIdList(
        [...(primary.deletedMovieIds || []), ...(secondary.deletedMovieIds || [])],
        500
      );
      const mergedDeletedMovieIds = candidateDeleted.filter((id) => {
        const activeTs = Math.max(primaryActiveMap.get(id) ?? -1, secondaryActiveMap.get(id) ?? -1);
        if (activeTs < 0) return true;
        const delTs = mergedDelTimestamps[id] || 0;
        // Explicit timestamped delete wins only if newer/equal to movie timestamp;
        // legacy (delTs === 0) tombstones only suppress preset movies (< 1e9), never user-created movies present on another device
        return delTs > 0 ? delTs >= activeTs : activeTs < 1_000_000_000 && !primaryActiveMap.has(id);
      });
      const deletedSet = new Set(mergedDeletedMovieIds);
      const mergedMovies = mergeMovieLists(
        [secondary.movies, primary.movies],
        mergedDeletedMovieIds
      );
      const primaryFavSet = new Set(primary.favoriteMovieIds || []);
      const mergedFavoriteMovieIds = Array.from(
        new Set([
          ...(primary.favoriteMovieIds || []),
          ...(secondary.favoriteMovieIds || []).filter(
            (id) => !primaryActiveMap.has(id) || primaryFavSet.has(id)
          ),
        ])
      ).filter((id) => !deletedSet.has(id));
      return {
        movies: mergedMovies,
        deletedMovieIds: mergedDeletedMovieIds,
        deletedMovieTimestamps: mergedDelTimestamps,
        watchedMovieIds: Array.from(
          new Set([...(localEnt.watchedMovieIds || []), ...(remoteNormalized.watchedMovieIds || [])])
        ),
        favoriteMovieIds: mergedFavoriteMovieIds,
      };
    })(),
    cleanedSpots: Array.from(
      new Set([...(localEnt.cleanedSpots || []), ...(remoteNormalized.cleanedSpots || [])])
    ),
    activityStats: mergeNumRecordMax(localEnt.activityStats, remoteNormalized.activityStats),
    exploredForestSpots: mergeNumRecordMax(
      localEnt.exploredForestSpots,
      remoteNormalized.exploredForestSpots
    ),
    exploredPlushieLocations: mergeNumRecordMax(
      localEnt.exploredPlushieLocations,
      remoteNormalized.exploredPlushieLocations
    ),
    plushieNotebook: plushieNb,
    customMilkTeas: Array.from(milkTeaMap.values()),
    giftBoxHistory: mergeArrayById<NonNullable<EntertainmentState['giftBoxHistory']>[number]>(
      secondary.giftBoxHistory,
      primary.giftBoxHistory,
      100
    ),
    luckyGiftHistory: mergeArrayById<NonNullable<EntertainmentState['luckyGiftHistory']>[number]>(
      secondary.luckyGiftHistory,
      primary.luckyGiftHistory,
      100
    ),
  };

  return normalizeEntertainmentState(combined);
}

export function mergeDeviceAccountStores(
  localStore: DeviceUserAccountStore,
  remoteStore: DeviceUserAccountStore | undefined | null,
  preferRemote: boolean
): DeviceUserAccountStore {
  if (!remoteStore || !Array.isArray(remoteStore.accounts)) return localStore;
  const map = new Map<string, DeviceUserAccount>();
  for (const acc of [...localStore.accounts, ...remoteStore.accounts]) {
    if (!acc || typeof acc.id !== 'string' || !acc.displayName) continue;
    const prev = map.get(acc.id);
    if (!prev || (acc.lastLoginAt || 0) >= (prev.lastLoginAt || 0)) {
      map.set(acc.id, acc);
    }
  }
  const mergedAccounts = Array.from(map.values())
    .sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0))
    .slice(0, 20);
  const preferredActiveId = preferRemote
    ? remoteStore.activeAccountId || localStore.activeAccountId
    : localStore.activeAccountId || remoteStore.activeAccountId;
  const activeAccountId =
    preferredActiveId && mergedAccounts.some((a) => a.id === preferredActiveId)
      ? preferredActiveId
      : mergedAccounts[0]?.id || null;
  return {
    activeAccountId,
    accounts: mergedAccounts,
  };
}

export function mergeProfileSettings(
  localSettings: AppSettings,
  remoteProfile: Partial<AppSettings['profile']> | undefined | null,
  preferRemote: boolean
): AppSettings {
  if (!remoteProfile || typeof remoteProfile !== 'object') return localSettings;
  const rName = typeof remoteProfile.displayName === 'string' ? remoteProfile.displayName.trim() : '';
  const rAvatar = typeof remoteProfile.avatar === 'string' ? remoteProfile.avatar : '';
  const rBio = typeof remoteProfile.bio === 'string' ? remoteProfile.bio : undefined;

  const localName = (localSettings.profile.displayName || '').trim();
  const localLooksDefault =
    !localName || localName === 'Chủ Tiệm Bánh' || localName === 'Khách Mơ Mộng';
  const remoteIsCustomized =
    Boolean(rName) && rName !== 'Chủ Tiệm Bánh' && rName !== 'Khách Mơ Mộng';

  if (!preferRemote && !(localLooksDefault && remoteIsCustomized)) {
    // Still backfill missing custom avatar if local still has default emoji
    const localHasEmojiOnly = !localSettings.profile.avatar || localSettings.profile.avatar.length <= 4;
    const remoteHasImage = rAvatar.startsWith('data:image/') || rAvatar.startsWith('/');
    if (localHasEmojiOnly && remoteHasImage) {
      return {
        ...localSettings,
        profile: {
          ...localSettings.profile,
          avatar: rAvatar,
        },
      };
    }
    return localSettings;
  }

  return {
    ...localSettings,
    profile: {
      displayName: rName || localSettings.profile.displayName,
      avatar: rAvatar || localSettings.profile.avatar,
      bio: rBio !== undefined ? rBio : localSettings.profile.bio,
    },
  };
}

export function extractOwnerThemeSnapshot(settings: AppSettings): Partial<AppSettings> {
  return {
    theme: settings.theme,
    accent: settings.accent,
    customTheme: settings.customTheme,
    customText: settings.customText,
    sealAppearance: settings.sealAppearance,
    activeSquirrelThemeId: settings.activeSquirrelThemeId,
    squirrelThemeOverrides: settings.squirrelThemeOverrides,
    customSquirrelThemes: settings.customSquirrelThemes,
    fontSize: settings.fontSize,
    density: settings.density,
    animationsEnabled: settings.animationsEnabled,
    randomBg: settings.randomBg,
    themeVaultUpdatedAt: settings.themeVaultUpdatedAt,
  };
}

export function mergeOwnerSettings(
  localSettings: AppSettings,
  remotePayload: {
    profile?: Partial<AppSettings['profile']> | null;
    themeSettings?: Partial<AppSettings> | null;
  },
  preferRemote: boolean
): AppSettings {
  let next = mergeProfileSettings(localSettings, remotePayload.profile, preferRemote);
  const rt = remotePayload.themeSettings;
  if (!rt || typeof rt !== 'object') return next;

  const localThemeTs = next.themeVaultUpdatedAt || 0;
  const remoteThemeTs =
    typeof rt.themeVaultUpdatedAt === 'number' && Number.isFinite(rt.themeVaultUpdatedAt)
      ? rt.themeVaultUpdatedAt
      : 0;
  const useRemoteTheme =
    remoteThemeTs !== localThemeTs ? remoteThemeTs > localThemeTs : preferRemote;

  if (!useRemoteTheme) return next;

  next = {
    ...next,
    theme: rt.theme === 'dark' || rt.theme === 'light' ? rt.theme : next.theme,
    accent: rt.accent || next.accent,
    customTheme: rt.customTheme
      ? {
          ...next.customTheme,
          ...rt.customTheme,
          savedColors: Array.isArray(rt.customTheme.savedColors)
            ? rt.customTheme.savedColors
            : next.customTheme.savedColors,
        }
      : next.customTheme,
    customText: rt.customText
      ? {
          ...(next.customText || {
            enabled: false,
            textHex: '#1e40af',
            savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
            fontId: 'quicksand',
          }),
          ...rt.customText,
        }
      : next.customText,
    sealAppearance: rt.sealAppearance
      ? {
          ...(next.sealAppearance || {}),
          ...rt.sealAppearance,
        }
      : next.sealAppearance,
    activeSquirrelThemeId:
      typeof rt.activeSquirrelThemeId === 'string' && rt.activeSquirrelThemeId.trim()
        ? rt.activeSquirrelThemeId
        : next.activeSquirrelThemeId,
    squirrelThemeOverrides:
      rt.squirrelThemeOverrides && typeof rt.squirrelThemeOverrides === 'object'
        ? rt.squirrelThemeOverrides
        : next.squirrelThemeOverrides,
    customSquirrelThemes: Array.isArray(rt.customSquirrelThemes)
      ? rt.customSquirrelThemes
      : next.customSquirrelThemes,
    fontSize: rt.fontSize || next.fontSize,
    density: rt.density || next.density,
    animationsEnabled:
      typeof rt.animationsEnabled === 'boolean' ? rt.animationsEnabled : next.animationsEnabled,
    randomBg: rt.randomBg ? { ...next.randomBg, ...rt.randomBg } : next.randomBg,
    themeVaultUpdatedAt: Math.max(localThemeTs, remoteThemeTs),
  };
  return next;
}
