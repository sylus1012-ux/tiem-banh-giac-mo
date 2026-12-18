import type { SpiritPet } from '../types';

export type SpiritJournalActionType =
  | 'visit'
  | 'feed'
  | 'care'
  | 'train'
  | 'play'
  | 'garden'
  | 'equip'
  | 'gacha';

export interface SpiritInteractionStats {
  spiritId: string;
  spiritName: string;
  spiritEmoji: string;
  totalInteractions: number;
  visitCount: number;
  feedCount: number;
  careCount: number;
  trainCount: number;
  playCount: number;
  gardenCount: number;
  lastVisitedAt: string;
  lastInteractedAt?: string;
}

export interface SpiritVisitLogEntry {
  id: string;
  spiritId: string;
  spiritName: string;
  spiritEmoji: string;
  actionType: SpiritJournalActionType;
  actionLabel: string;
  emotionLabel: string;
  emotionEmoji: string;
  timestamp: string;
}

export interface PersistedSpiritJournal {
  statsBySpiritId: Record<string, SpiritInteractionStats>;
  visitHistory: SpiritVisitLogEntry[];
}

export interface SpiritEmotionInfo {
  label: string;
  emoji: string;
  badgeClass: string;
  note: string;
}

export const SPIRIT_JOURNAL_STORAGE_KEY = 'tbgm_spirit_journal_v1';

export function getSpiritEmotionInfo(
  spirit: SpiritPet,
  isInGarden?: boolean
): SpiritEmotionInfo {
  if (isInGarden) {
    return {
      label: 'Tung Tăng Dạo Vườn',
      emoji: '🌿',
      badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      note: 'Đang hít thở hương hoa và đón nắng trong Vườn Ngọt.',
    };
  }
  if (spirit.hunger < 45) {
    return {
      label: 'Đang Thèm Bánh Ngọt',
      emoji: '🍰',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
      note: 'Bụng bé hơi đói, cho bé ăn một miếng bánh kem nhé!',
    };
  }
  if (spirit.mood >= 92 && spirit.affection >= 80) {
    return {
      label: 'Ngập Tràn Hạnh Phúc',
      emoji: '🥰',
      badgeClass: 'bg-pink-100 text-pink-900 border-pink-300',
      note: 'Bé cực kỳ quấn quýt và tỏa hào quang ngọt ngào bên bạn.',
    };
  }
  if (spirit.mood >= 75) {
    return {
      label: 'Vui Vẻ Phấn Khởi',
      emoji: '😄',
      badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
      note: 'Tinh thần bé đang rất tốt và sẵn sàng vui chơi.',
    };
  }
  if (spirit.mood >= 50) {
    return {
      label: 'Bình Yên Thư Thái',
      emoji: '😌',
      badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      note: 'Bé đang lim dim nghỉ ngơi nhẹ nhàng ở góc tiệm.',
    };
  }
  return {
    label: 'Cần Được Vỗ Về',
    emoji: '🥺',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    note: 'Hãy chăm sóc hoặc chơi cùng để bé vui trở lại nha.',
  };
}

export function readSpiritJournal(): PersistedSpiritJournal {
  try {
    const raw = window.localStorage.getItem(SPIRIT_JOURNAL_STORAGE_KEY);
    if (!raw) {
      return { statsBySpiritId: {}, visitHistory: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedSpiritJournal>;
    return {
      statsBySpiritId:
        parsed.statsBySpiritId && typeof parsed.statsBySpiritId === 'object'
          ? parsed.statsBySpiritId
          : {},
      visitHistory: Array.isArray(parsed.visitHistory)
        ? parsed.visitHistory.slice(0, 60)
        : [],
    };
  } catch {
    return { statsBySpiritId: {}, visitHistory: [] };
  }
}

export function writeSpiritJournal(journal: PersistedSpiritJournal): void {
  try {
    window.localStorage.setItem(
      SPIRIT_JOURNAL_STORAGE_KEY,
      JSON.stringify({
        statsBySpiritId: journal.statsBySpiritId,
        visitHistory: journal.visitHistory.slice(0, 60),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function recordSpiritJournalEvent(
  prev: PersistedSpiritJournal,
  params: {
    spirit: SpiritPet;
    actionType: SpiritJournalActionType;
    actionLabel: string;
    isInGarden?: boolean;
  }
): PersistedSpiritJournal {
  const { spirit, actionType, actionLabel, isInGarden } = params;
  const nowIso = new Date().toISOString();
  const emotion = getSpiritEmotionInfo(spirit, isInGarden);

  const existing = prev.statsBySpiritId[spirit.id] || {
    spiritId: spirit.id,
    spiritName: spirit.name,
    spiritEmoji: spirit.emoji,
    totalInteractions: 0,
    visitCount: 0,
    feedCount: 0,
    careCount: 0,
    trainCount: 0,
    playCount: 0,
    gardenCount: 0,
    lastVisitedAt: nowIso,
  };

  const isInteraction =
    actionType === 'feed' ||
    actionType === 'care' ||
    actionType === 'train' ||
    actionType === 'play' ||
    actionType === 'equip';

  const updatedStats: SpiritInteractionStats = {
    ...existing,
    spiritName: spirit.name,
    spiritEmoji: spirit.emoji,
    totalInteractions: existing.totalInteractions + (isInteraction ? 1 : 0),
    visitCount: existing.visitCount + (actionType === 'visit' ? 1 : 0),
    feedCount: existing.feedCount + (actionType === 'feed' ? 1 : 0),
    careCount: existing.careCount + (actionType === 'care' ? 1 : 0),
    trainCount: existing.trainCount + (actionType === 'train' ? 1 : 0),
    playCount: existing.playCount + (actionType === 'play' ? 1 : 0),
    gardenCount: existing.gardenCount + (actionType === 'garden' ? 1 : 0),
    lastVisitedAt: nowIso,
    lastInteractedAt: isInteraction ? nowIso : existing.lastInteractedAt,
  };

  const newLog: SpiritVisitLogEntry = {
    id: `spj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    spiritId: spirit.id,
    spiritName: spirit.name,
    spiritEmoji: spirit.emoji,
    actionType,
    actionLabel,
    emotionLabel: emotion.label,
    emotionEmoji: emotion.emoji,
    timestamp: nowIso,
  };

  const next: PersistedSpiritJournal = {
    statsBySpiritId: {
      ...prev.statsBySpiritId,
      [spirit.id]: updatedStats,
    },
    visitHistory: [newLog, ...prev.visitHistory].slice(0, 60),
  };

  writeSpiritJournal(next);
  return next;
}
