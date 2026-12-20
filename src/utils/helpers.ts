import type { Character, GgaiRoleLinks } from '../types';
import {
  CHRISTMAS_MELODY_TRACKS,
  type ChristmasMelodyTrack,
} from '../data/christmasMusicData';

export function formatDateVi(ts?: number): string {
  if (!ts) return 'Chưa cập nhật';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function formatDateTimeVi(ts?: number): string {
  if (!ts) return 'Chưa sao lưu';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function calculateCompletionPercent(char: Character): number {
  const isOpenWorld = char.charMode === 'open_world';
  const ow = char.openWorldData;
  const checks = isOpenWorld
    ? [
        Boolean(char.name.trim()),
        Boolean(char.description.trim()),
        Boolean(char.avatar.trim()),
        Boolean(char.world.trim() || char.worldBuilding.worldName.trim()),
        Boolean(char.worldBuilding.era.trim() || char.worldBuilding.location.trim()),
        Boolean(char.worldBuilding.worldRules.trim() || char.worldBuilding.history.trim()),
        Boolean(ow?.startingLocation?.trim() || ow?.worldScale?.trim()),
        Boolean(ow?.mechanics?.trim() || ow?.narratorStyle?.trim()),
        Boolean((ow?.npcListPrompt?.trim().length || 0) > 0 || (ow?.npcs?.length || 0) > 0),
        Boolean(char.soul.systemPrompt.trim() || char.soul.scenario.trim()),
        Boolean(char.greetings.some((g) => g.content.trim().length > 0)),
        char.tags.length > 0,
      ]
    : [
        Boolean(char.name.trim()),
        Boolean(char.description.trim()),
        Boolean(char.avatar.trim()),
        Boolean(char.gender.trim()),
        Boolean(char.occupation.trim()),
        Boolean(char.world.trim()),
        Boolean(char.appearance.hairColor.trim() || char.appearance.dailyOutfit.trim()),
        Boolean(char.personality.summary.trim()),
        Boolean(char.speechStyle.speakingWay.trim() || char.speechStyle.tone.trim()),
        Boolean(char.backstory.past.trim()),
        Boolean(char.soul.systemPrompt.trim() || char.soul.scenario.trim()),
        Boolean(char.greetings.some((g) => g.content.trim().length > 0)),
        char.tags.length > 0,
      ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

export function buildFullCharacterPrompt(char: Character): string {
  const parts: string[] = [];
  const isOpenWorld = char.charMode === 'open_world';
  const ow = char.openWorldData;

  if (isOpenWorld) {
    parts.push(`=== HỒ SƠ OPEN WORLD: ${char.name || 'Chưa đặt tên'} ===`);
    if (char.slogan) parts.push(`Slogan: ${char.slogan}`);
    if (char.description) parts.push(`Mô tả tổng quan:\n${char.description}`);
    if (char.userRole) parts.push(`Vai trò người chơi (User Role): ${char.userRole}`);
    if (ow?.worldScale || ow?.startingLocation) {
      parts.push(
        `Quy mô thế giới: ${ow.worldScale || '-'} | Điểm khởi đầu: ${ow.startingLocation || '-'}`
      );
    }

    const wb = char.worldBuilding;
    const worldLines = [
      (char.world || wb.worldName) && `Tên thế giới: ${char.world || wb.worldName}`,
      wb.era && `Thời đại: ${wb.era}`,
      wb.location && `Địa lý & Bản đồ: ${wb.location}`,
      wb.landmarks && `Địa danh nổi bật: ${wb.landmarks}`,
      wb.socialSystem && `Hệ thống xã hội: ${wb.socialSystem}`,
      wb.factions && `Chính trị & Phe phái: ${wb.factions}`,
      wb.culture && `Văn hóa & Tôn giáo: ${wb.culture}`,
      wb.races && `Chủng tộc & Sinh vật: ${wb.races}`,
      wb.magic && `Ma thuật / Năng lượng: ${wb.magic}`,
      wb.technology && `Công nghệ: ${wb.technology}`,
      wb.worldRules && `Quy luật thế giới: ${wb.worldRules}`,
      wb.history && `Lịch sử thế giới: ${wb.history}`,
    ].filter(Boolean);
    if (worldLines.length) parts.push(`[BỐI CẢNH & WORLD LORE]\n${worldLines.join('\n')}`);

    if (ow?.npcListPrompt?.trim()) {
      parts.push(`[PROMPT HỆ THỐNG & DANH SÁCH NPC]\n${ow.npcListPrompt.trim()}`);
    }

    if (ow?.npcs && ow.npcs.length > 0) {
      const npcLines = ow.npcs
        .filter((n) => n.name.trim())
        .map((n, i) =>
          [
            `${i + 1}. ${n.name}${n.role ? ` (${n.role})` : ''}${n.faction ? ` — Phe: ${n.faction}` : ''}`,
            n.genderAge && `   Giới tính/Tuổi: ${n.genderAge}`,
            n.appearance && `   Ngoại hình: ${n.appearance}`,
            n.personality && `   Tính cách: ${n.personality}`,
            n.relationToUser && `   Quan hệ với người chơi: ${n.relationToUser}`,
          ]
            .filter(Boolean)
            .join('\n')
        );
      if (npcLines.length) parts.push(`[DÀN NPC & NHÂN VẬT TRONG THẾ GIỚI]\n${npcLines.join('\n')}`);
    }

    const mechLines = [
      ow?.narratorStyle && `Phong cách dẫn truyện (GM/Narrator): ${ow.narratorStyle}`,
      ow?.mechanics && `Cơ chế hệ thống & Chỉ số: ${ow.mechanics}`,
      ow?.questSystem && `Hệ thống nhiệm vụ & Sự kiện: ${ow.questSystem}`,
      ow?.statusBarTemplate && `Mẫu khung trạng thái:\n${ow.statusBarTemplate}`,
    ].filter(Boolean);
    if (mechLines.length) parts.push(`[CƠ CHẾ OPEN WORLD / RPG]\n${mechLines.join('\n')}`);
  } else {
    parts.push(`=== HỒ SƠ NHÂN VẬT: ${char.name || 'Chưa đặt tên'} ===`);
    if (char.realName || char.aliases || char.nickname) {
      parts.push(
        `Tên thật: ${char.realName || '-'} | Tên khác: ${char.aliases || '-'} | Biệt danh: ${char.nickname || '-'}`
      );
    }
    parts.push(
      `Giới tính: ${char.gender || '-'} | Tuổi: ${char.age || '-'} | Chủng tộc: ${char.species || '-'} | Nghề nghiệp: ${char.occupation || '-'}`
    );
    if (char.world) parts.push(`Thế giới: ${char.world}`);
    if (char.description) parts.push(`Mô tả ngắn:\n${char.description}`);

    const appLines = [
      char.appearance.height && `Chiều cao: ${char.appearance.height}`,
      char.appearance.hairStyle && `Kiểu tóc: ${char.appearance.hairStyle}`,
      char.appearance.hairColor && `Màu tóc: ${char.appearance.hairColor}`,
      char.appearance.eyeColor && `Màu mắt: ${char.appearance.eyeColor}`,
      char.appearance.dailyOutfit && `Trang phục: ${char.appearance.dailyOutfit}`,
      char.appearance.scent && `Mùi hương: ${char.appearance.scent}`,
    ].filter(Boolean);
    if (appLines.length) parts.push(`[NGOẠI HÌNH]\n${appLines.join('\n')}`);

    const perLines = [
      char.personality.summary && `Tổng quát: ${char.personality.summary}`,
      char.personality.likes && `Sở thích: ${char.personality.likes}`,
      char.personality.dislikes && `Điều ghét: ${char.personality.dislikes}`,
      char.personality.habits && `Thói quen: ${char.personality.habits}`,
      char.personality.treatUser && `Cách đối xử với người dùng: ${char.personality.treatUser}`,
    ].filter(Boolean);
    if (perLines.length) parts.push(`[TÍNH CÁCH]\n${perLines.join('\n')}`);

    const speechLines = [
      char.speechStyle.speakingWay && `Cách nói: ${char.speechStyle.speakingWay}`,
      char.speechStyle.tone && `Giọng điệu: ${char.speechStyle.tone}`,
      char.speechStyle.pronouns && `Xưng hô: ${char.speechStyle.pronouns}`,
      char.speechStyle.catchphrase && `Câu cửa miệng: ${char.speechStyle.catchphrase}`,
    ].filter(Boolean);
    if (speechLines.length) parts.push(`[GIỌNG NÓI]\n${speechLines.join('\n')}`);

    if (char.backstory.past) parts.push(`[QUÁ KHỨ / BACKSTORY]\n${char.backstory.past}`);

    const singleMechLines = [
      ow?.narratorStyle && `Phong cách dẫn truyện (GM/Narrator): ${ow.narratorStyle}`,
      ow?.mechanics && `Cơ chế hệ thống & Chỉ số (HP, MP, Tiền tệ, Hảo cảm, Khám phá...): ${ow.mechanics}`,
      ow?.questSystem && `Hệ thống Nhiệm vụ & Sự kiện ngẫu nhiên: ${ow.questSystem}`,
      ow?.statusBarTemplate && `Mẫu khung trạng thái:\n${ow.statusBarTemplate}`,
    ].filter(Boolean);
    if (singleMechLines.length) {
      parts.push(`[CƠ CHẾ DẪN TRUYỆN, CHỈ SỐ & NHIỆM VỤ RPG]\n${singleMechLines.join('\n\n')}`);
    }
  }

  if (char.soul.scenario) parts.push(`[BỐI CẢNH / SCENARIO]\n${char.soul.scenario}`);
  if (char.soul.characterDefinition) {
    parts.push(`[${isOpenWorld ? 'WORLD DEFINITION' : 'CHARACTER DEFINITION'}]\n${char.soul.characterDefinition}`);
  }
  if (char.soul.systemPrompt) parts.push(`[SYSTEM PROMPT]\n${char.soul.systemPrompt}`);

  const defaultGreet = char.greetings.find((g) => g.isDefault) || char.greetings[0];
  if (defaultGreet?.content) {
    parts.push(`[LỜI CHÀO ĐẦU TIÊN]\n${defaultGreet.content}`);
  }

  if (char.rules.length > 0) {
    parts.push(`[QUY TẮC ${isOpenWorld ? 'OPEN WORLD' : 'NHÂN VẬT'}]\n- ${char.rules.join('\n- ')}`);
  }

  return parts.join('\n\n');
}

/**
 * Safely extract a YouTube video ID from an allowlisted YouTube URL.
 * Blocks javascript:, data:, or non-YouTube domains.
 */
export function extractSafeYoutubeId(rawUrl: string): string | null {
  try {
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    let videoId: string | null = null;
    if (host === 'youtu.be') {
      videoId = url.pathname.slice(1).split('/')[0] || null;
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v');
      } else if (url.pathname.startsWith('/embed/') || url.pathname.startsWith('/shorts/')) {
        videoId = url.pathname.split('/')[2] || null;
      }
    }
    if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return videoId;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates and compresses an uploaded avatar image (JPG/PNG/WEBP) into a lightweight Data URL.
 */
export async function processAvatarUpload(file: File): Promise<string> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WEBP nhé!');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Ảnh vượt quá 6MB. Vui lòng chọn ảnh nhẹ hơn nhé!');
  }

  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ảnh không hợp lệ hoặc bị hỏng.'));
      img.onload = () => {
        const maxDim = 640;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function slugifyFilename(name: string): string {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nhan-vat'
  );
}

export interface GgaiLinkSlotMeta {
  key: 'bl' | 'bg' | 'gl' | 'gb';
  tag: 'BL' | 'BG' | 'GL' | 'GB';
  label: string;
  shortLabel: string;
  emoji: string;
  placeholder: string;
  badgeClass: string;
}

export const GGAI_LINK_SLOTS: GgaiLinkSlotMeta[] = [
  {
    key: 'bl',
    tag: 'BL',
    label: 'Link Chat Role GGAI — BL',
    shortLabel: 'Vào GGAI · BL',
    emoji: '💙',
    placeholder: 'https://... (Dán link chat role bản BL trong GGAI)',
    badgeClass:
      'border-sky-300 bg-sky-50/95 tbgm-permanent-black hover:bg-sky-100 dark:border-sky-700/70 dark:bg-sky-950/60 dark:hover:bg-sky-900/80',
  },
  {
    key: 'bg',
    tag: 'BG',
    label: 'Link Chat Role GGAI — BG',
    shortLabel: 'Vào GGAI · BG',
    emoji: '🩷',
    placeholder: 'https://... (Dán link chat role bản BG trong GGAI)',
    badgeClass:
      'border-pink-300 bg-pink-50/95 tbgm-permanent-black hover:bg-pink-100 dark:border-pink-700/70 dark:bg-pink-950/60 dark:hover:bg-pink-900/80',
  },
  {
    key: 'gl',
    tag: 'GL',
    label: 'Link Chat Role GGAI — GL',
    shortLabel: 'Vào GGAI · GL',
    emoji: '🌸',
    placeholder: 'https://... (Dán link chat role bản GL trong GGAI)',
    badgeClass:
      'border-rose-300 bg-rose-50/95 tbgm-permanent-black hover:bg-rose-100 dark:border-rose-700/70 dark:bg-rose-950/60 dark:hover:bg-rose-900/80',
  },
  {
    key: 'gb',
    tag: 'GB',
    label: 'Link Chat Role GGAI — GB',
    shortLabel: 'Vào GGAI · GB',
    emoji: '💜',
    placeholder: 'https://... (Dán link chat role bản GB trong GGAI)',
    badgeClass:
      'border-violet-300 bg-violet-50/95 tbgm-permanent-black hover:bg-violet-100 dark:border-violet-700/70 dark:bg-violet-950/60 dark:hover:bg-violet-900/80',
  },
];

export function characterHasTag(tags: string[] | undefined, targetTag: string): boolean {
  if (!Array.isArray(tags) || tags.length === 0) return false;
  const normalizedTarget = targetTag.trim().toLowerCase();
  return tags.some((t) => typeof t === 'string' && t.trim().toLowerCase() === normalizedTarget);
}

export function getCharacterModeBadgeLabel(
  char: Pick<Character, 'charMode' | 'genre' | 'tags'>
): 'OPEN WORLD' | 'CHAR LẺ: NP' | 'CHAR LẺ' {
  const tags = Array.isArray(char.tags) ? char.tags : [];
  const genreNorm = (char.genre || '').trim().toLowerCase();

  const isOpenWorld =
    char.charMode === 'open_world' ||
    genreNorm === 'open world' ||
    tags.some((t) => typeof t === 'string' && t.trim().toLowerCase() === 'open world');
  if (isOpenWorld) return 'OPEN WORLD';

  const isNp =
    genreNorm === 'np' ||
    characterHasTag(tags, 'NP') ||
    tags.some((t) => typeof t === 'string' && /^np(?:\s*\/?\s*audio)?$/i.test(t.trim()));
  if (isNp) return 'CHAR LẺ: NP';

  return 'CHAR LẺ';
}

const EXPLICIT_ONLY_ROUTE_MATCHERS: Array<{ key: keyof GgaiRoleLinks; pattern: RegExp }> = [
  { key: 'bl', pattern: /^(?:only[\s-]*bl|bl[\s-]*only)$/i },
  { key: 'bg', pattern: /^(?:only[\s-]*bg|bg[\s-]*only)$/i },
  { key: 'gl', pattern: /^(?:only[\s-]*gl|gl[\s-]*only)$/i },
  { key: 'gb', pattern: /^(?:only[\s-]*gb|gb[\s-]*only)$/i },
];

const ROUTE_TAG_MATCHERS: Array<{ key: keyof GgaiRoleLinks; pattern: RegExp }> = [
  { key: 'bl', pattern: /^(?:only[\s-]*bl|bl[\s-]*only|bl)$/i },
  { key: 'bg', pattern: /^(?:only[\s-]*bg|bg[\s-]*only|bg)$/i },
  { key: 'gl', pattern: /^(?:only[\s-]*gl|gl[\s-]*only|gl)$/i },
  { key: 'gb', pattern: /^(?:only[\s-]*gb|gb[\s-]*only|gb)$/i },
];

/**
 * Returns only the GGAI link slots matching the character's selected route tags:
 * - Only BL / Only GL / Only GB / Only BG (or a single route tag) -> 1 link box
 * - BL + BG (or any 2 selected route tags) -> 2 link boxes
 * - 3 or 4 selected route tags -> 3 or 4 link boxes
 * - No route tags selected yet -> defaults to BL · BG · GL
 */
export function getVisibleGgaiSlotsForCharacter(tags?: string[]): GgaiLinkSlotMeta[] {
  const cleanTags = Array.isArray(tags)
    ? tags.filter((t): t is string => typeof t === 'string').map((t) => t.trim()).filter(Boolean)
    : [];

  // 1. If the character explicitly has an "Only BL / Only GL / Only GB / Only BG" tag, honor it strictly.
  const explicitOnlyKeys = new Set<keyof GgaiRoleLinks>();
  for (const raw of cleanTags) {
    for (const { key, pattern } of EXPLICIT_ONLY_ROUTE_MATCHERS) {
      if (pattern.test(raw)) {
        explicitOnlyKeys.add(key);
      }
    }
  }
  if (explicitOnlyKeys.size > 0) {
    return GGAI_LINK_SLOTS.filter((slot) => explicitOnlyKeys.has(slot.key));
  }

  // 2. Otherwise match whichever route tags (BL, BG, GL, GB) are selected on the character.
  const matchedRouteKeys = new Set<keyof GgaiRoleLinks>();
  for (const raw of cleanTags) {
    for (const { key, pattern } of ROUTE_TAG_MATCHERS) {
      if (pattern.test(raw)) {
        matchedRouteKeys.add(key);
      }
    }
  }

  if (matchedRouteKeys.size > 0) {
    return GGAI_LINK_SLOTS.filter((slot) => matchedRouteKeys.has(slot.key));
  }

  // 3. Fallback when no pairing/route tag is set yet: show standard 3 routes (BL · BG · GL)
  return GGAI_LINK_SLOTS.filter((slot) => slot.key !== 'gb');
}

export function sanitizeExternalHttpUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return null;

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    if (/\s/.test(candidate) || !candidate.includes('.')) return null;
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getValidGgaiLinks(links?: Character['ggaiLinks'], tags?: string[]) {
  if (!links) return [];
  const visibleSlots = getVisibleGgaiSlotsForCharacter(tags);
  return visibleSlots
    .map((slot) => {
      const safeUrl = sanitizeExternalHttpUrl(links[slot.key]);
      return safeUrl ? { ...slot, url: safeUrl } : null;
    })
    .filter((item): item is GgaiLinkSlotMeta & { url: string } => item !== null);
}

// ============================================================================
// Gentle Synthesized Bakery Music Box (Web Audio API) for built-in tracks
// ============================================================================
class BakerySynthEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private volume = 0.25;
  private playing = false;
  private currentPreset = 'musicbox';
  private onTrackEnd: (() => void) | null = null;
  private unlockListeners = new Set<(unlocked: boolean) => void>();
  private sealPlaying = false;
  private sealTimer: number | null = null;
  private sealStep = 0;

  private presets: Record<string, number[]> = {
    musicbox: [523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33],
    cafe: [440, 523.25, 659.25, 587.33, 523.25, 493.88, 440, 392],
    starlight: [587.33, 739.99, 880, 1174.66, 987.77, 880, 739.99, 659.25],
    lullaby: [392, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440],
  };

  private notifyUnlock(unlocked: boolean) {
    this.unlockListeners.forEach((fn) => {
      try {
        fn(unlocked);
      } catch {
        // Ignore listener errors
      }
    });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.ctx.onstatechange = () => {
          this.notifyUnlock(this.ctx?.state === 'running');
        };
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  isUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  onUnlockChange(listener: (unlocked: boolean) => void): () => void {
    this.unlockListeners.add(listener);
    return () => {
      this.unlockListeners.delete(listener);
    };
  }

  async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'running') {
      this.notifyUnlock(true);
      return true;
    }
    try {
      await ctx.resume();
    } catch {
      // Browser autoplay policy still awaiting user gesture
    }
    const unlocked = this.isUnlocked();
    this.notifyUnlock(unlocked);
    if (unlocked && this.updateNoticePlaying) {
      this.playNextUpdateNoticeBgmStep();
    } else if (unlocked && this.sealPlaying) {
      this.playNextSealBgmStep();
    } else if (unlocked && this.christmasBgmPlaying) {
      this.playNextChristmasBgmStep();
    } else if (unlocked && this.playing) {
      this.playNextScheduledNote();
    }
    return unlocked;
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
  }

  private playToneNow(ctx: AudioContext, freq: number) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08 * this.volume + 0.005, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  private playBellPartial(
    ctx: AudioContext,
    freq: number,
    delaySec: number,
    peakGain: number,
    durationSec: number,
    type: OscillatorType = 'sine'
  ) {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.008, peakGain * (0.4 + this.volume * 0.9)),
      start + 0.012
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.03);
  }

  private playBakeryBellNow(
    ctx: AudioContext,
    variant: 'gate' | 'mission' | 'special' = 'gate'
  ) {
    if (variant === 'gate') {
      // Cute bakery entrance door bell: crisp double brass/crystal ting-ting + fairy shimmer
      this.playBellPartial(ctx, 1318.51, 0, 0.11, 0.55, 'triangle'); // E6
      this.playBellPartial(ctx, 2637.02, 0, 0.055, 0.42, 'sine'); // E7 bell partial
      this.playBellPartial(ctx, 1975.53, 0.015, 0.045, 0.48, 'sine'); // B6 shimmer
      this.playBellPartial(ctx, 1661.22, 0.135, 0.115, 0.7, 'triangle'); // G#6
      this.playBellPartial(ctx, 3322.44, 0.135, 0.05, 0.48, 'sine'); // G#7 sparkle
      this.playBellPartial(ctx, 2637.02, 0.25, 0.038, 0.45, 'sine'); // delicate echo
      return;
    }

    if (variant === 'special') {
      // Royal celebratory double-bell arpeggio for Holiday / Surprise quests
      const notes = [1174.66, 1479.98, 1760, 2349.32]; // D6 F#6 A6 D7
      notes.forEach((f, idx) => {
        this.playBellPartial(ctx, f, idx * 0.085, 0.095, 0.65, 'triangle');
        this.playBellPartial(ctx, f * 2, idx * 0.085 + 0.008, 0.035, 0.4, 'sine');
      });
      return;
    }

    // 'mission': Cheerful bakery counter bell + sweet star chime
    const missionNotes = [1046.5, 1318.51, 1567.98, 2093.0]; // C6 E6 G6 C7
    missionNotes.forEach((f, idx) => {
      this.playBellPartial(ctx, f, idx * 0.075, 0.1, 0.55, 'triangle');
      this.playBellPartial(ctx, f * 2, idx * 0.075 + 0.005, 0.038, 0.36, 'sine');
    });
  }

  playBakeryBell(variant: 'gate' | 'mission' | 'special' = 'gate') {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'running') {
        this.playBakeryBellNow(ctx, variant);
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              this.playBakeryBellNow(ctx, variant);
            }
          })
          .catch(() => {
            // AudioContext awaiting user gesture
          });
      }
    } catch {
      // Ignore AudioContext restriction errors
    }
  }

  playChime(freq = 880) {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'running') {
        this.playToneNow(ctx, freq);
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              this.playToneNow(ctx, freq);
            }
          })
          .catch(() => {
            // AudioContext blocked until interaction
          });
      }
    } catch {
      // AudioContext blocked until interaction
    }
  }

  private playSparkleNotesNow(ctx: AudioContext, notes: number[], spacing = 0.058) {
    notes.forEach((freq, idx) => {
      this.playBellPartial(ctx, freq, idx * spacing, 0.075, 0.45, 'sine');
      this.playBellPartial(ctx, freq * 2, idx * spacing + 0.012, 0.028, 0.34, 'triangle');
    });
  }

  /** Crystalline harp-celesta shimmer chime for Phép Thuật Lấp Lánh */
  playSparkleMagicChime() {
    const chords = [
      [1046.5, 1318.51, 1567.98, 1975.53, 2093.0, 2637.02], // Cmaj9 crystalline
      [1174.66, 1479.98, 1760.0, 2217.46, 2349.32, 2959.96], // Dmaj9 sunny sweet
      [1396.91, 1760.0, 2093.0, 2489.02, 2793.83, 3520.0], // F Lydian dreamy
      [1244.51, 1567.98, 1864.66, 2349.32, 2489.02, 3135.96], // Ebmaj9 sugar fairy
    ];
    const notes = chords[Math.floor(Math.random() * chords.length)];
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'running') {
        this.playSparkleNotesNow(ctx, notes, 0.052);
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              this.playSparkleNotesNow(ctx, notes, 0.052);
            }
          })
          .catch(() => {});
      }
    } catch {
      // AudioContext blocked until interaction
    }
  }

  /** Festive surprise reveal chime for Tiệm Quà May Mắn */
  playLuckyBoxRevealChime(isRare = false) {
    const notes = isRare
      ? [783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32]
      : [880.0, 1108.73, 1318.51, 1760.0];
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'running') {
        this.playSparkleNotesNow(ctx, notes, 0.068);
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              this.playSparkleNotesNow(ctx, notes, 0.068);
            }
          })
          .catch(() => {});
      }
    } catch {
      // AudioContext blocked until interaction
    }
  }

  private playNextScheduledNote() {
    if (!this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const notes = this.presets[this.currentPreset] || this.presets.musicbox;
    const stepsPerTrack = Math.max(32, notes.length * 6);
    if (this.step > 0 && this.step >= stepsPerTrack) {
      this.step = 0;
      const endCb = this.onTrackEnd;
      if (endCb) {
        try {
          endCb();
        } catch {
          // Ignore callback errors
        }
        return;
      }
    }
    const freq = notes[this.step % notes.length];
    this.playToneNow(ctx, freq);
    this.step++;
  }

  start(preset = 'musicbox', onTrackEnd?: () => void) {
    const normalizedPreset = this.presets[preset] ? preset : 'musicbox';
    this.onTrackEnd = onTrackEnd || null;
    if (this.playing && this.currentPreset === normalizedPreset && this.timer !== null) {
      void this.unlock();
      return;
    }
    this.stopChristmasBgm();
    this.stop();
    this.playing = true;
    this.currentPreset = normalizedPreset;
    this.onTrackEnd = onTrackEnd || null;
    this.step = 0;

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.playNextScheduledNote();
    } else {
      void this.unlock();
    }

    this.timer = window.setInterval(() => {
      this.playNextScheduledNote();
    }, 680);
  }

  stop() {
    this.playing = false;
    this.onTrackEnd = null;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private playSealPadChord(ctx: AudioContext, freqs: number[], durationSec = 2.6) {
    const now = ctx.currentTime;
    const padGainScale = Math.max(0.012, 0.032 * (0.4 + this.volume * 0.9));
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(padGainScale, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    });
  }

  private playNextSealBgmStep() {
    if (!this.sealPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    // Ethereal Dmaj7 -> Bm7 -> Gmaj7 -> A6sus4 starry celesta & crystal harp progression
    const sealMelodyHz = [
      587.33, 739.99, 880.0, 1108.73, 1174.66, 880.0, // Dmaj7 (D5 F#5 A5 C#6 D6 A5)
      493.88, 587.33, 739.99, 987.77, 880.0, 739.99, // Bm7 (B4 D5 F#5 B5 A5 F#5)
      392.0, 493.88, 739.99, 987.77, 783.99, 739.99, // Gmaj7 (G4 B4 F#5 B5 G5 F#5)
      440.0, 554.37, 659.25, 880.0, 739.99, 659.25, // A6 (A4 C#5 E5 A5 F#5 E5)
    ];
    const barChords: number[][] = [
      [146.83, 220.0, 277.18], // D3 A3 C#4
      [123.47, 185.0, 220.0], // B2 F#3 A3
      [98.0, 146.83, 185.0], // G2 D3 F#3
      [110.0, 164.81, 220.0], // A2 E3 A3
    ];

    const stepIdx = this.sealStep % sealMelodyHz.length;
    const noteHz = sealMelodyHz[stepIdx];

    if (stepIdx % 6 === 0) {
      const chordIdx = Math.floor(stepIdx / 6) % barChords.length;
      this.playSealPadChord(ctx, barChords[chordIdx], 2.75);
    }

    // Soft crystal celesta pluck
    this.playBellPartial(ctx, noteHz, 0, 0.055, 0.95, 'sine');
    this.playBellPartial(ctx, noteHz * 1.5, 0.015, 0.014, 0.55, 'triangle');

    // Delicate starry octave shimmer on dreamy beats
    if (stepIdx % 3 === 0) {
      this.playBellPartial(ctx, noteHz * 2, 0.04, 0.016, 0.85, 'sine');
    }

    this.sealStep++;
  }

  startSealBgm() {
    if (this.sealPlaying && this.sealTimer !== null) {
      void this.unlock();
      return;
    }
    this.stop();
    this.stopSealBgm();
    this.sealPlaying = true;
    this.sealStep = 0;

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.playNextSealBgmStep();
    } else {
      void this.unlock();
    }

    this.sealTimer = window.setInterval(() => {
      this.playNextSealBgmStep();
    }, 450);
  }

  private ambientHorrorPlaying = false;
  private ambientHorrorTimer: number | null = null;
  private ambientHorrorStep = 0;

  isAmbientHorrorPlaying(): boolean {
    return this.ambientHorrorPlaying;
  }

  /** Howling midnight wind through old Gothic manor cracks (filtered pink/white noise swell) */
  private playHorrorWindGustNow(ctx: AudioContext, durationSec = 2.8) {
    try {
      const now = ctx.currentTime;
      const sampleRate = ctx.sampleRate;
      const frameCount = Math.floor(sampleRate * durationSec);
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < frameCount; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown/pink-ish low rumble noise
        data[i] = (lastOut + 0.045 * white) / 1.045;
        lastOut = data[i];
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(4.2, now);
      filter.frequency.setValueAtTime(190, now);
      filter.frequency.exponentialRampToValueAtTime(390, now + durationSec * 0.48);
      filter.frequency.exponentialRampToValueAtTime(165, now + durationSec);

      const gain = ctx.createGain();
      const peak = Math.max(0.025, 0.14 * (0.4 + this.volume * 0.9));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + durationSec * 0.42);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + durationSec + 0.05);
    } catch {
      // Ignore WebAudio buffer errors
    }
  }

  /** Creaking wooden floorboards in an old hallway (low slip-stick wooden resonance pulses) */
  private playHorrorFloorCreakNow(ctx: AudioContext) {
    try {
      const pulses = [0, 0.09, 0.19, 0.31, 0.44, 0.58];
      pulses.forEach((offset, idx) => {
        const start = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        const baseFreq = 128 - idx * 8;
        osc.frequency.setValueAtTime(baseFreq, start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(52, baseFreq - 26), start + 0.075);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(280 - idx * 15, start);
        filter.Q.setValueAtTime(3.2, start);

        const peak = Math.max(0.012, 0.048 * (0.4 + this.volume * 0.9));
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.082);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.09);
      });
    } catch {
      // Ignore WebAudio errors
    }
  }

  /** Distant muffled heartbeat & eerie minor-second grandfather clock chime */
  private playHorrorHeartbeatAndGhostChimeNow(ctx: AudioContext) {
    try {
      const now = ctx.currentTime;
      // Double heartbeat lub-dub
      [0, 0.24].forEach((offset, idx) => {
        const start = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 64 : 54, start);
        osc.frequency.exponentialRampToValueAtTime(32, start + 0.18);
        const peak = Math.max(0.025, 0.095 * (0.4 + this.volume * 0.9));
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.21);
      });

      // Faint eerie music-box ghost harmonic
      this.playBellPartial(ctx, 622.25, 0.45, 0.024, 1.35, 'sine'); // D#5
      this.playBellPartial(ctx, 659.25, 0.65, 0.018, 1.45, 'triangle'); // E5 dissonant whisper
    } catch {
      // Ignore WebAudio errors
    }
  }

  playHorrorSampleOnce(kind: 'wind' | 'creak' | 'heartbeat') {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const trigger = () => {
        if (kind === 'wind') {
          this.playHorrorWindGustNow(ctx, 2.5);
        } else if (kind === 'creak') {
          this.playHorrorFloorCreakNow(ctx);
        } else {
          this.playHorrorHeartbeatAndGhostChimeNow(ctx);
        }
      };
      if (ctx.state === 'running') {
        trigger();
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              trigger();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore
    }
  }

  private playNextAmbientHorrorStep() {
    if (!this.ambientHorrorPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const cycle = this.ambientHorrorStep % 3;
    if (cycle === 0) {
      this.playHorrorWindGustNow(ctx, 3.0);
    } else if (cycle === 1) {
      this.playHorrorFloorCreakNow(ctx);
    } else {
      this.playHorrorHeartbeatAndGhostChimeNow(ctx);
    }
    this.ambientHorrorStep++;
  }

  startAmbientHorror() {
    if (this.ambientHorrorPlaying && this.ambientHorrorTimer !== null) {
      void this.unlock();
      return;
    }
    this.stopAmbientHorror();
    this.ambientHorrorPlaying = true;
    this.ambientHorrorStep = 0;

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.playNextAmbientHorrorStep();
    } else {
      void this.unlock().then((ok) => {
        if (ok && this.ambientHorrorPlaying) {
          this.playNextAmbientHorrorStep();
        }
      });
    }

    this.ambientHorrorTimer = window.setInterval(() => {
      this.playNextAmbientHorrorStep();
    }, 3600);
  }

  stopAmbientHorror() {
    this.ambientHorrorPlaying = false;
    if (this.ambientHorrorTimer !== null) {
      window.clearInterval(this.ambientHorrorTimer);
      this.ambientHorrorTimer = null;
    }
  }

  setAmbientHorror(enabled: boolean) {
    if (enabled) {
      this.startAmbientHorror();
    } else {
      this.stopAmbientHorror();
    }
  }

  // ============================================================================
  // HAUNTED MUSIC ARCHIVE SYNTH COMPOSITIONS (6 distinct eerie melodies)
  // ============================================================================
  private hauntedMelodyPlaying = false;
  private hauntedMelodyTimer: number | null = null;
  private hauntedMelodyStep = 0;
  private hauntedMelodyStyle:
    | 'circus-waltz'
    | 'gothic-organ'
    | 'porcelain-box'
    | 'manor-piano'
    | 'crypt-violin'
    | 'midnight-clock' = 'circus-waltz';

  private playNextHauntedMelodyStep() {
    if (!this.hauntedMelodyPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const step = this.hauntedMelodyStep;
    const style = this.hauntedMelodyStyle;

    if (style === 'circus-waltz') {
      // Cursed carnival 3/4 waltz in D minor with eerie detuned calliope overtone
      const notes = [293.66, 440.0, 466.16, 293.66, 523.25, 466.16, 261.63, 415.3, 440.0, 220.0, 349.23, 329.63];
      const freq = notes[step % notes.length];
      const isDownbeat = step % 3 === 0;
      this.playBellPartial(ctx, freq, 0, isDownbeat ? 0.042 : 0.026, isDownbeat ? 0.85 : 0.55, 'triangle');
      this.playBellPartial(ctx, freq * 1.009, 0.02, 0.015, 0.48, 'sine');
      if (isDownbeat) {
        this.playBellPartial(ctx, freq * 0.5, 0, 0.03, 0.9, 'sine');
      }
    } else if (style === 'gothic-organ') {
      // Deep brooding cathedral organ in C# minor / diminished
      const roots = [138.59, 138.59, 123.47, 116.54, 103.83, 123.47];
      const root = roots[step % roots.length];
      this.playBellPartial(ctx, root, 0, 0.045, 1.35, 'sawtooth');
      this.playBellPartial(ctx, root * 1.5, 0.04, 0.024, 1.15, 'triangle');
      this.playBellPartial(ctx, root * 2.378, 0.08, 0.018, 1.1, 'sine');
    } else if (style === 'porcelain-box') {
      // Broken porcelain music box lullaby with ghost dissonance
      const notes = [659.25, 783.99, 739.99, 659.25, 587.33, 622.25, 493.88, 659.25];
      const freq = notes[step % notes.length];
      this.playBellPartial(ctx, freq, 0, 0.032, 1.05, 'sine');
      this.playBellPartial(ctx, freq * 2.004, 0.01, 0.014, 0.75, 'sine');
      if (step % 4 === 3) {
        this.playBellPartial(ctx, freq * 0.943, 0.14, 0.014, 0.9, 'triangle');
      }
    } else if (style === 'manor-piano') {
      // Slow phantom manor arpeggio
      const arp = [220.0, 261.63, 329.63, 415.3, 329.63, 261.63, 196.0, 246.94, 293.66, 369.99, 293.66, 246.94];
      const freq = arp[step % arp.length];
      this.playBellPartial(ctx, freq, 0, 0.036, 1.15, 'triangle');
      this.playBellPartial(ctx, freq * 0.5, 0, 0.022, 1.2, 'sine');
    } else if (style === 'crypt-violin') {
      // Mournful bowed string drone + eerie pulse
      const chords = [196.0, 233.08, 220.0, 185.0, 174.61, 164.81];
      const f = chords[step % chords.length];
      this.playBellPartial(ctx, f, 0, 0.028, 1.45, 'sawtooth');
      this.playBellPartial(ctx, f * 1.498, 0.08, 0.02, 1.35, 'triangle');
      if (step % 2 === 0) {
        this.playHorrorHeartbeatAndGhostChimeNow(ctx);
      }
    } else {
      // midnight-clock: grandfather chime + distant wind/creak
      if (step % 4 === 0) {
        this.playHorrorWindGustNow(ctx, 2.2);
      } else if (step % 4 === 2) {
        this.playHorrorFloorCreakNow(ctx);
      }
      const clockNotes = [440.0, 392.0, 349.23, 329.63];
      const f = clockNotes[step % clockNotes.length];
      this.playBellPartial(ctx, f, 0.05, 0.032, 1.4, 'sine');
      this.playBellPartial(ctx, f * 0.5, 0.06, 0.024, 1.4, 'triangle');
    }

    this.hauntedMelodyStep++;
  }

  startHauntedMelody(
    style:
      | 'circus-waltz'
      | 'gothic-organ'
      | 'porcelain-box'
      | 'manor-piano'
      | 'crypt-violin'
      | 'midnight-clock'
  ) {
    this.stopHauntedMelody();
    this.hauntedMelodyPlaying = true;
    this.hauntedMelodyStyle = style;
    this.hauntedMelodyStep = 0;

    const intervalMs =
      style === 'circus-waltz'
        ? 440
        : style === 'porcelain-box'
          ? 520
          : style === 'manor-piano'
            ? 560
            : style === 'gothic-organ'
              ? 950
              : style === 'crypt-violin'
                ? 1100
                : 1200;

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.playNextHauntedMelodyStep();
    } else {
      void this.unlock().then((ok) => {
        if (ok && this.hauntedMelodyPlaying) {
          this.playNextHauntedMelodyStep();
        }
      });
    }

    this.hauntedMelodyTimer = window.setInterval(() => {
      this.playNextHauntedMelodyStep();
    }, intervalMs);
  }

  stopHauntedMelody() {
    this.hauntedMelodyPlaying = false;
    if (this.hauntedMelodyTimer !== null) {
      window.clearInterval(this.hauntedMelodyTimer);
      this.hauntedMelodyTimer = null;
    }
  }

  playHauntedCircusFanfare() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const run = () => {
        const notes = [293.66, 349.23, 440.0, 415.3, 587.33];
        notes.forEach((f, idx) => {
          this.playBellPartial(ctx, f, idx * 0.085, 0.04, 0.55, 'triangle');
        });
      };
      if (ctx.state === 'running') {
        run();
      } else {
        void ctx.resume().then(() => {
          if (ctx.state === 'running') run();
        }).catch(() => {});
      }
    } catch {
      // Ignore
    }
  }

  stopSealBgm() {
    this.sealPlaying = false;
    if (this.sealTimer !== null) {
      window.clearInterval(this.sealTimer);
      this.sealTimer = null;
    }
  }

  // ============================================================================
  // CUTE PIXEL UPDATE NOTIFICATION BGM & ARRIVAL CHIME (3 sweet melodies)
  // ============================================================================
  private updateNoticePlaying = false;
  private updateNoticeTimer: number | null = null;
  private updateNoticeStep = 0;
  private updateNoticeMelodyIdx = 0;

  playUpdateArrivalChime() {
    const arpeggios = [
      [1046.5, 1318.51, 1567.98, 1975.53, 2093.0, 2637.02], // Cmaj9 sparkle
      [1174.66, 1479.98, 1760.0, 2217.46, 2349.32], // Dmaj9 sunny
      [1396.91, 1760.0, 2093.0, 2637.02, 2793.83], // Fmaj9 candy
    ];
    const notes = arpeggios[Math.floor(Math.random() * arpeggios.length)];
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const run = () => {
        this.playSparkleNotesNow(ctx, notes, 0.062);
      };
      if (ctx.state === 'running') {
        run();
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              run();
            }
          })
          .catch(() => {});
      }
    } catch {
      // Ignore WebAudio restriction
    }
  }

  private playNextUpdateNoticeBgmStep() {
    if (!this.updateNoticePlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const melodies: Array<{ notes: number[]; pads: number[][] }> = [
      {
        // 1. Strawberry Music Box (Fmaj7 -> G6 -> Em7 -> Am9)
        notes: [
          698.46, 880.0, 1046.5, 1318.51, 1174.66, 1046.5,
          783.99, 987.77, 1174.66, 1318.51, 1174.66, 987.77,
          659.25, 783.99, 987.77, 1174.66, 1046.5, 987.77,
          880.0, 1046.5, 1318.51, 1567.98, 1318.51, 1046.5,
        ],
        pads: [
          [174.61, 220.0, 261.63],
          [196.0, 246.94, 293.66],
          [164.81, 196.0, 246.94],
          [220.0, 261.63, 329.63],
        ],
      },
      {
        // 2. Starry Pixel Lullaby (Cmaj9 -> Am7 -> Fmaj7 -> G6)
        notes: [
          1046.5, 1318.51, 1567.98, 1479.98, 1318.51, 1174.66,
          880.0, 1046.5, 1318.51, 1174.66, 1046.5, 987.77,
          698.46, 880.0, 1046.5, 1318.51, 1174.66, 1046.5,
          783.99, 987.77, 1174.66, 1567.98, 1318.51, 1174.66,
        ],
        pads: [
          [130.81, 196.0, 246.94],
          [110.0, 164.81, 220.0],
          [174.61, 220.0, 261.63],
          [196.0, 246.94, 293.66],
        ],
      },
      {
        // 3. Pastel Dream Waltz (Gmaj7 -> Em9 -> Cmaj7 -> D6)
        notes: [
          783.99, 987.77, 1174.66, 1479.98, 1318.51, 1174.66,
          659.25, 783.99, 987.77, 1318.51, 1174.66, 987.77,
          523.25, 659.25, 783.99, 987.77, 1046.5, 987.77,
          587.33, 739.99, 880.0, 1174.66, 987.77, 880.0,
        ],
        pads: [
          [196.0, 246.94, 293.66],
          [164.81, 196.0, 246.94],
          [130.81, 164.81, 246.94],
          [146.83, 220.0, 293.66],
        ],
      },
    ];

    const chosen = melodies[this.updateNoticeMelodyIdx % melodies.length];
    const stepIdx = this.updateNoticeStep % chosen.notes.length;
    const freq = chosen.notes[stepIdx];

    if (stepIdx % 6 === 0) {
      const chordIdx = Math.floor(stepIdx / 6) % chosen.pads.length;
      this.playSealPadChord(ctx, chosen.pads[chordIdx], 2.4);
    }

    // Sweet kawaii celesta & pixel music-box tone
    this.playBellPartial(ctx, freq, 0, 0.056, 0.85, 'sine');
    this.playBellPartial(ctx, freq * 2, 0.012, 0.018, 0.55, 'triangle');
    if (stepIdx % 3 === 0) {
      this.playBellPartial(ctx, freq * 1.5, 0.035, 0.014, 0.65, 'sine');
    }

    this.updateNoticeStep++;
  }

  startUpdateNoticeBgm(randomize = true) {
    if (this.updateNoticePlaying && this.updateNoticeTimer !== null) {
      void this.unlock();
      return;
    }
    this.stopUpdateNoticeBgm();
    this.updateNoticePlaying = true;
    this.updateNoticeStep = 0;
    if (randomize) {
      this.updateNoticeMelodyIdx = Math.floor(Math.random() * 3);
    }

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.playNextUpdateNoticeBgmStep();
    } else {
      void this.unlock().then((ok) => {
        if (ok && this.updateNoticePlaying) {
          this.playNextUpdateNoticeBgmStep();
        }
      });
    }

    this.updateNoticeTimer = window.setInterval(() => {
      this.playNextUpdateNoticeBgmStep();
    }, 410);
  }

  stopUpdateNoticeBgm() {
    this.updateNoticePlaying = false;
    if (this.updateNoticeTimer !== null) {
      window.clearInterval(this.updateNoticeTimer);
      this.updateNoticeTimer = null;
    }
  }

  isUpdateNoticeBgmPlaying(): boolean {
    return this.updateNoticePlaying;
  }

  // ============================================================================
  // CHRISTMAS SLEIGH BELL INTERACTIVE BUTTON SFX
  // ============================================================================
  private christmasBellEnabled = true;
  private lastChristmasBellAt = 0;
  private christmasBellSeq = 0;
  private sleighNoiseBuffer: AudioBuffer | null = null;

  setChristmasBellEnabled(enabled: boolean) {
    this.christmasBellEnabled = enabled;
  }

  isChristmasBellEnabled(): boolean {
    return this.christmasBellEnabled;
  }

  private getSleighNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.sleighNoiseBuffer && this.sleighNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.sleighNoiseBuffer;
    }
    try {
      const frameCount = Math.max(256, Math.floor(ctx.sampleRate * 0.055));
      const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frameCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.sleighNoiseBuffer = buffer;
      return buffer;
    } catch {
      return null;
    }
  }

  private playSleighJingleShimmer(
    ctx: AudioContext,
    delaySec: number,
    peakGain: number,
    durationSec = 0.042
  ) {
    const buffer = this.getSleighNoiseBuffer(ctx);
    if (!buffer) return;
    try {
      const start = ctx.currentTime + delaySec;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(6400, start);
      bandpass.Q.setValueAtTime(2.6, start);

      const gain = ctx.createGain();
      const scaled = Math.max(0.004, peakGain * (0.35 + this.volume * 0.85));
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(scaled, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);
      noise.start(start);
      noise.stop(start + durationSec + 0.015);
    } catch {
      // Ignore WebAudio errors
    }
  }

  private playChristmasButtonBellNow(
    ctx: AudioContext,
    variant: 'soft' | 'bright' | 'festive' = 'soft'
  ) {
    // Festive Jingle Bells / C-major sparkle scale notes in high register
    const jingleScale = [1318.51, 1567.98, 2093.0, 1760.0, 1975.53, 2349.32];
    const baseFreq = jingleScale[this.christmasBellSeq % jingleScale.length];
    this.christmasBellSeq = (this.christmasBellSeq + 1) % 1000;

    if (variant === 'festive') {
      // Crisp double Christmas sleigh-bell chime for primary CTA buttons
      this.playBellPartial(ctx, baseFreq, 0, 0.042, 0.24, 'triangle');
      this.playBellPartial(ctx, baseFreq * 2.0, 0, 0.024, 0.19, 'sine');
      this.playBellPartial(ctx, baseFreq * 3.02, 0.004, 0.011, 0.14, 'sine');
      this.playSleighJingleShimmer(ctx, 0, 0.024, 0.042);

      const secondFreq = baseFreq * 1.25; // Major 3rd uplift
      this.playBellPartial(ctx, secondFreq, 0.055, 0.046, 0.28, 'triangle');
      this.playBellPartial(ctx, secondFreq * 2.0, 0.055, 0.026, 0.22, 'sine');
      this.playBellPartial(ctx, secondFreq * 3.01, 0.06, 0.012, 0.15, 'sine');
      this.playSleighJingleShimmer(ctx, 0.055, 0.022, 0.046);
      return;
    }

    if (variant === 'bright') {
      // Sparkling brass-crystal Christmas chime
      this.playBellPartial(ctx, baseFreq, 0, 0.038, 0.22, 'triangle');
      this.playBellPartial(ctx, baseFreq * 2.0, 0.004, 0.022, 0.18, 'sine');
      this.playBellPartial(ctx, baseFreq * 3.02, 0.008, 0.01, 0.13, 'sine');
      this.playSleighJingleShimmer(ctx, 0, 0.02, 0.038);
      return;
    }

    // 'soft': Gentle, light sleigh-bell tick-chime for everyday buttons & nav tabs
    this.playBellPartial(ctx, baseFreq, 0, 0.032, 0.19, 'sine');
    this.playBellPartial(ctx, baseFreq * 2.01, 0.003, 0.018, 0.15, 'triangle');
    this.playBellPartial(ctx, baseFreq * 3.03, 0.006, 0.009, 0.11, 'sine');
    this.playSleighJingleShimmer(ctx, 0, 0.016, 0.034);
  }

  playChristmasButtonBell(
    variant: 'soft' | 'bright' | 'festive' = 'soft',
    options?: { force?: boolean }
  ) {
    const force = Boolean(options?.force);
    if (!force && !this.christmasBellEnabled) return;

    const nowMs = Date.now();
    if (!force && nowMs - this.lastChristmasBellAt < 65) {
      return;
    }
    this.lastChristmasBellAt = nowMs;

    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'running') {
        this.playChristmasButtonBellNow(ctx, variant);
      } else {
        void ctx
          .resume()
          .then(() => {
            if (ctx.state === 'running') {
              this.notifyUnlock(true);
              this.playChristmasButtonBellNow(ctx, variant);
            }
          })
          .catch(() => {
            // AudioContext awaiting user gesture
          });
      }
    } catch {
      // Ignore WebAudio restriction errors
    }
  }

  // ============================================================================
  // CHRISTMAS BACKGROUND MUSIC PLAYER ENGINE (Góc Giải Trí)
  // ============================================================================
  private christmasBgmPlaying = false;
  private christmasBgmTimer: number | null = null;
  private christmasBgmStep = 0;
  private christmasBgmTrackId = CHRISTMAS_MELODY_TRACKS[0].id;
  private christmasBgmVolume = 0.55;
  private onChristmasTrackEnd: (() => void) | null = null;
  private christmasBgmListeners = new Set<() => void>();

  private notifyChristmasBgmChange() {
    this.christmasBgmListeners.forEach((fn) => {
      try {
        fn();
      } catch {
        // Ignore subscriber error
      }
    });
  }

  onChristmasBgmChange(listener: () => void): () => void {
    this.christmasBgmListeners.add(listener);
    return () => {
      this.christmasBgmListeners.delete(listener);
    };
  }

  getChristmasBgmState() {
    return {
      playing: this.christmasBgmPlaying,
      trackId: this.christmasBgmTrackId,
      volume: this.christmasBgmVolume,
      step: this.christmasBgmStep,
    };
  }

  setChristmasBgmVolume(v: number) {
    this.christmasBgmVolume = Math.max(0, Math.min(1, v));
    this.notifyChristmasBgmChange();
  }

  private getActiveChristmasTrack(): ChristmasMelodyTrack {
    return (
      CHRISTMAS_MELODY_TRACKS.find((t) => t.id === this.christmasBgmTrackId) ||
      CHRISTMAS_MELODY_TRACKS[0]
    );
  }

  private playChristmasMelodyTone(
    ctx: AudioContext,
    freq: number,
    peakGain: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    delaySec = 0
  ) {
    if (this.christmasBgmVolume <= 0.01) return;
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    const scaled = Math.max(0.002, peakGain * this.christmasBgmVolume);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(scaled, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.04);
  }

  private playNextChristmasBgmStep() {
    if (!this.christmasBgmPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const track = this.getActiveChristmasTrack();
    if (this.christmasBgmStep >= track.notes.length) {
      this.christmasBgmStep = 0;
      const endCb = this.onChristmasTrackEnd;
      if (endCb) {
        try {
          endCb();
        } catch {
          // Ignore callback error
        }
        return;
      }
    }

    const note = track.notes[this.christmasBgmStep % track.notes.length];
    if (note.freq > 0) {
      // Warm celesta + sparkling bell harmonic
      this.playChristmasMelodyTone(ctx, note.freq, 0.072, 0.56, 'sine', 0);
      this.playChristmasMelodyTone(ctx, note.freq * 2, 0.018, 0.34, 'triangle', 0.006);
    }
    if (note.harmonyFreq && note.harmonyFreq > 0) {
      // Cozy lower accompaniment
      this.playChristmasMelodyTone(ctx, note.harmonyFreq, 0.036, 0.85, 'sine', 0);
      this.playChristmasMelodyTone(ctx, note.harmonyFreq * 1.5, 0.016, 0.72, 'triangle', 0.01);
    }
    if (note.jingle && this.christmasBgmVolume > 0.05) {
      this.playSleighJingleShimmer(ctx, 0, 0.012 * Math.max(0.3, this.christmasBgmVolume), 0.036);
    }

    this.christmasBgmStep += 1;
  }

  startChristmasBgm(trackId?: string, onTrackEnd?: () => void) {
    const resolvedId =
      trackId && CHRISTMAS_MELODY_TRACKS.some((t) => t.id === trackId)
        ? trackId
        : this.christmasBgmTrackId;

    this.onChristmasTrackEnd = onTrackEnd || null;
    if (
      this.christmasBgmPlaying &&
      this.christmasBgmTrackId === resolvedId &&
      this.christmasBgmTimer !== null
    ) {
      void this.unlock();
      return;
    }

    this.stop(); // Pause default synth BGM so two melodies never clash
    this.stopChristmasBgm();
    this.christmasBgmPlaying = true;
    this.christmasBgmTrackId = resolvedId;
    this.christmasBgmStep = 0;
    this.onChristmasTrackEnd = onTrackEnd || null;

    const track = this.getActiveChristmasTrack();
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running') {
      this.playNextChristmasBgmStep();
    } else {
      void this.unlock();
    }

    this.christmasBgmTimer = window.setInterval(() => {
      this.playNextChristmasBgmStep();
    }, track.stepMs);

    this.notifyChristmasBgmChange();
  }

  stopChristmasBgm() {
    const wasPlaying = this.christmasBgmPlaying || this.christmasBgmTimer !== null;
    this.christmasBgmPlaying = false;
    this.onChristmasTrackEnd = null;
    if (this.christmasBgmTimer !== null) {
      window.clearInterval(this.christmasBgmTimer);
      this.christmasBgmTimer = null;
    }
    if (wasPlaying) {
      this.notifyChristmasBgmChange();
    }
  }
}

export const bakeryAudio = new BakerySynthEngine();

/** Quiet hours window: from offHour:offMinute (inclusive) until onHour:onMinute (exclusive, default 21:00 -> 06:00). */
export function isMusicQuietHours(
  date: Date = new Date(),
  offHour = 21,
  offMinute = 0,
  onHour = 6,
  onMinute = 0
): boolean {
  const nowMins = date.getHours() * 60 + date.getMinutes();
  const offMins = offHour * 60 + offMinute;
  const onMins = onHour * 60 + onMinute;
  if (offMins === onMins) return false;
  if (offMins > onMins) {
    return nowMins >= offMins || nowMins < onMins;
  }
  return nowMins >= offMins && nowMins < onMins;
}

/** Exact timestamp (ms) of the next local morning reopen time (default 06:00:00.000). */
export function getNextMorningOpenTimestamp(
  from: Date = new Date(),
  onHour = 6,
  onMinute = 0
): number {
  const target = new Date(from);
  target.setHours(onHour, onMinute, 0, 0);
  if (from.getTime() >= target.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

/** Exact timestamp (ms) of the next local daily off-time (default 21:00:00.000). */
export function getNextDailyOffTimestamp(
  from: Date = new Date(),
  offHour = 21,
  offMinute = 0
): number {
  const target = new Date(from);
  target.setHours(offHour, offMinute, 0, 0);
  if (from.getTime() >= target.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

const imageToneCache = new Map<string, 'white' | 'black'>();

function computeCanvasLuminance(
  img: HTMLImageElement,
  region: 'bottom' | 'center' | 'full'
): number | null {
  try {
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    if (!nw || !nh) return null;

    const canvas = document.createElement('canvas');
    const size = 16;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    let sx = 0;
    let sy = 0;
    let sw = nw;
    let sh = nh;

    if (region === 'bottom') {
      sy = Math.floor(nh * 0.62);
      sh = Math.max(1, nh - sy);
    } else if (region === 'center') {
      sx = Math.floor(nw * 0.15);
      sy = Math.floor(nh * 0.2);
      sw = Math.max(1, Math.floor(nw * 0.7));
      sh = Math.max(1, Math.floor(nh * 0.6));
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    let totalLum = 0;
    let count = 0;

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255;
      if (a < 0.1) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Relative perceived luminance
      totalLum += (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      count++;
    }

    if (count === 0) return null;
    return totalLum / count;
  } catch {
    return null;
  }
}

/**
 * Determines whether text overlaid on an image should be pure 'white' or pure 'black'
 * based on the average brightness of the target region of the image.
 */
export function resolveImageOverlayTextColor(
  img: HTMLImageElement,
  region: 'bottom' | 'center' | 'full' = 'bottom',
  onResolved?: (tone: 'white' | 'black') => void,
  fallbackTone: 'white' | 'black' = 'white'
): 'white' | 'black' {
  const src = img.currentSrc || img.src || '';
  const cacheKey = `${region}:${src}`;
  const cached = imageToneCache.get(cacheKey);
  if (cached) {
    onResolved?.(cached);
    return cached;
  }

  const directLum = computeCanvasLuminance(img, region);
  if (directLum !== null) {
    const tone: 'white' | 'black' = directLum >= 0.62 ? 'black' : 'white';
    imageToneCache.set(cacheKey, tone);
    onResolved?.(tone);
    return tone;
  }

  // If tainted canvas (external image without crossOrigin attribute on the DOM <img>),
  // probe asynchronously with an anonymous CORS Image in the background
  if (src && /^https?:\/\//i.test(src) && onResolved) {
    const probe = new Image();
    probe.crossOrigin = 'anonymous';
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => {
      const probeLum = computeCanvasLuminance(probe, region);
      const tone: 'white' | 'black' =
        probeLum !== null ? (probeLum >= 0.62 ? 'black' : 'white') : fallbackTone;
      imageToneCache.set(cacheKey, tone);
      onResolved(tone);
    };
    probe.onerror = () => {
      imageToneCache.set(cacheKey, fallbackTone);
      onResolved(fallbackTone);
    };
    probe.src = src;
  }

  return fallbackTone;
}
