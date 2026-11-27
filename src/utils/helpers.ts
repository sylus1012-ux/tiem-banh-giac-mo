import type { Character, GgaiRoleLinks } from '../types';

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
  private unlockListeners = new Set<(unlocked: boolean) => void>();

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
    if (unlocked && this.playing) {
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

  private playNextScheduledNote() {
    if (!this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const notes = this.presets[this.currentPreset] || this.presets.musicbox;
    const freq = notes[this.step % notes.length];
    this.playToneNow(ctx, freq);
    this.step++;
  }

  start(preset = 'musicbox') {
    const normalizedPreset = this.presets[preset] ? preset : 'musicbox';
    if (this.playing && this.currentPreset === normalizedPreset && this.timer !== null) {
      void this.unlock();
      return;
    }
    this.stop();
    this.playing = true;
    this.currentPreset = normalizedPreset;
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
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const bakeryAudio = new BakerySynthEngine();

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
