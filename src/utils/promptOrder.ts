import type { PromptItem } from '../types';

/**
 * Extracts an explicit sequence number from a prompt's folderName or title
 * (e.g. "LỆNH SỐ 01", "Lệnh số 04", "Số 02", "Lệnh 3", "#05", "02. ...").
 * Returns null if the prompt is not explicitly numbered.
 */
export function extractPromptOrderNumber(
  prompt: Pick<PromptItem, 'folderName' | 'title'>
): number | null {
  const folder = (prompt.folderName || '').trim();
  const title = (prompt.title || '').trim();

  // 1. Check explicit command number in folderName (most common: "LỆNH SỐ 01", "Lệnh 02", "Số 03", "#04")
  const folderPatterns = [
    /l[eệ]nh\s*s[oố]\s*#?\s*(\d+)/i,
    /s[oố]\s*#?\s*(\d+)/i,
    /l[eệ]nh\s*#?\s*(\d+)/i,
    /^\s*#?(\d+)(?:\s*[\.\-\)\:]|\s*$)/,
  ];
  for (const re of folderPatterns) {
    const m = folder.match(re);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      if (Number.isFinite(n) && n >= 0) return n;
    }
  }

  // 2. Fallback: check explicit command number in title ("Lệnh số 02...", "02. ...")
  const titlePatterns = [
    /l[eệ]nh\s*s[oố]\s*#?\s*(\d+)/i,
    /^\s*s[oố]\s*#?\s*(\d+)\b/i,
    /^\s*l[eệ]nh\s*#?\s*(\d+)\b/i,
    /^\s*#?(\d+)\s*[\.\-\)\:]/,
  ];
  for (const re of titlePatterns) {
    const m = title.match(re);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      if (Number.isFinite(n) && n >= 0) return n;
    }
  }

  return null;
}

/**
 * Recovers original creation timestamp from `prompt.createdAt` or legacy `prompt-<timestamp>` IDs.
 * Never depends on mutable `updatedAt`, so editing a prompt never changes its locked position.
 */
export function getPromptStableCreatedAt(prompt: PromptItem): number {
  if (typeof prompt.createdAt === 'number' && Number.isFinite(prompt.createdAt) && prompt.createdAt > 0) {
    return prompt.createdAt;
  }
  const idMatch = /^prompt-(\d{10,})$/.exec(prompt.id || '');
  if (idMatch) {
    const ts = Number.parseInt(idMatch[1], 10);
    if (Number.isFinite(ts) && ts > 0) return ts;
  }
  const numIdMatch = /-(\d+)$/.exec(prompt.id || '');
  if (numIdMatch) {
    const n = Number.parseInt(numIdMatch[1], 10);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return Number.MAX_SAFE_INTEGER;
}

/**
 * Deterministic comparator that permanently locks prompt order within each category:
 * 1. Explicit command number (e.g. LỆNH SỐ 01 < LỆNH SỐ 02 < ... < LỆNH SỐ 10)
 * 2. Locked permanent `orderIndex` (never modified on edit / copy / folder rename)
 * 3. Original immutable `createdAt` (or timestamp baked into `prompt-<ts>` ID)
 * 4. Original array index / ID tie-breaker
 */
export function sortCategoryPromptsLocked(
  items: PromptItem[]
): PromptItem[] {
  const indexed = items.map((item, rawIdx) => ({
    item,
    rawIdx,
    explicitNum: extractPromptOrderNumber(item),
    hasOrderIndex:
      typeof item.orderIndex === 'number' && Number.isFinite(item.orderIndex),
    createdAt: getPromptStableCreatedAt(item),
  }));

  indexed.sort((a, b) => {
    // 1. Explicit command numbering ALWAYS wins ("LỆNH SỐ 01, 02, 03, 04...")
    if (a.explicitNum !== null && b.explicitNum !== null) {
      if (a.explicitNum !== b.explicitNum) return a.explicitNum - b.explicitNum;
    } else if (a.explicitNum !== null && b.explicitNum === null) {
      // Numbered commands stay grouped cleanly before unnumbered ones unless b already has an earlier explicit orderIndex
      return -1;
    } else if (a.explicitNum === null && b.explicitNum !== null) {
      return 1;
    }

    // 2. Permanent locked orderIndex
    if (a.hasOrderIndex && b.hasOrderIndex) {
      const diff = (a.item.orderIndex as number) - (b.item.orderIndex as number);
      if (diff !== 0) return diff;
    } else if (a.hasOrderIndex !== b.hasOrderIndex) {
      return a.hasOrderIndex ? -1 : 1;
    }

    // 3. Immutable creation timestamp (never updatedAt!)
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;

    // 4. Stable original array position
    if (a.rawIdx !== b.rawIdx) return a.rawIdx - b.rawIdx;
    return a.item.id.localeCompare(b.item.id);
  });

  return indexed.map(({ item, createdAt }, idx) => ({
    ...item,
    orderIndex: idx + 1,
    createdAt:
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) && item.createdAt > 0
        ? item.createdAt
        : createdAt < Number.MAX_SAFE_INTEGER
          ? createdAt
          : idx + 1,
  }));
}

/**
 * Normalizes and permanently locks prompt ordering for BOTH categories
 * ("important" = Prompt lệnh quan trọng, "entertainment" = Prompt lệnh giải trí) independently.
 */
export function normalizeLockedPrompts(prompts: PromptItem[]): PromptItem[] {
  const important = sortCategoryPromptsLocked(
    prompts.filter((p) => p.category === 'important')
  );
  const entertainment = sortCategoryPromptsLocked(
    prompts.filter((p) => p.category === 'entertainment')
  );
  const others = prompts.filter(
    (p) => p.category !== 'important' && p.category !== 'entertainment'
  );
  return [...important, ...entertainment, ...others];
}
