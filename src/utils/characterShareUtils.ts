import type { Character, GgaiRoleLinks } from '../types';
import { sanitizeExternalHttpUrl } from './helpers';

export type CharacterVisualMood = 'sweet' | 'romantic' | 'playful' | 'midnight' | 'royal';
export type GgaiLinkSlotKey = keyof GgaiRoleLinks;

export function detectCharacterMood(
  char?: Pick<Character, 'genre' | 'tags' | 'charMode'> | null
): CharacterVisualMood {
  if (!char) return 'sweet';
  const hay = `${char.genre || ''} ${(char.tags || []).join(' ')}`.toLowerCase();
  if (/(horror|kinh dị|ma ám|haunted|dark|yandere|ác quỷ|ma cà rồng|mafia|hắc ám|huyền bí|ghost|vampire|obsidian)/.test(hay)) {
    return 'midnight';
  }
  if (/(hoàng gia|cung đình|royal|cổ trang|fantasy|phép thuật|huyền huyễn|quý tộc|tổng tài|open world)/.test(hay)) {
    return 'royal';
  }
  if (/(hài|comedy|học đường|thanh xuân|đời thường|slice|chữa lành|np|audio)/.test(hay)) {
    return 'playful';
  }
  if (/(ngôn tình|lãng mạn|romance|bl|gl|bg|gb|tình cảm|ngọt sủng)/.test(hay)) {
    return 'romantic';
  }
  return 'sweet';
}

export function buildCharacterWebShareUrl(characterId: string): string {
  if (typeof window === 'undefined') {
    return `?char=${encodeURIComponent(characterId)}`;
  }
  try {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('char', characterId);
    return url.toString();
  } catch {
    return `${window.location.origin}/?char=${encodeURIComponent(characterId)}`;
  }
}

export function buildCharacterInviteCopyText(char: Character): string {
  const shareUrl = buildCharacterWebShareUrl(char.id);
  const lines = [
    `🧁✨ Mời bạn ghé thăm hồ sơ "${char.name}" tại Tiệm Bánh Giấc Mơ!`,
    char.slogan ? `💌 "${char.slogan}"` : null,
    char.tags?.length ? `🏷️ Thể loại & Tag: ${char.tags.slice(0, 6).join(' · ')}` : null,
    `🌐 Link mở thẳng hồ sơ: ${shareUrl}`,
  ].filter(Boolean);
  return lines.join('\n');
}

export function parseBatchGgaiLinks(
  rawText: string,
  allowedKeys: GgaiLinkSlotKey[] = ['bl', 'bg', 'gl', 'gb']
): {
  parsed: Partial<GgaiRoleLinks>;
  matchedCount: number;
} {
  const result: Partial<GgaiRoleLinks> = {};
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const unlabeledUrls: string[] = [];

  for (const line of lines) {
    const urlMatch = line.match(/https?:\/\/[^\s"'<>]+/i);
    if (!urlMatch) continue;
    const cleanUrl = sanitizeExternalHttpUrl(urlMatch[0]);
    if (!cleanUrl) continue;

    const prefix = line.slice(0, line.indexOf(urlMatch[0])).toLowerCase();
    let matchedKey: GgaiLinkSlotKey | null = null;
    if (/\bbl\b/.test(prefix)) matchedKey = 'bl';
    else if (/\bbg\b/.test(prefix)) matchedKey = 'bg';
    else if (/\bgl\b/.test(prefix)) matchedKey = 'gl';
    else if (/\bgb\b/.test(prefix)) matchedKey = 'gb';

    if (matchedKey && allowedKeys.includes(matchedKey) && !result[matchedKey]) {
      result[matchedKey] = cleanUrl;
    } else if (!matchedKey) {
      unlabeledUrls.push(cleanUrl);
    }
  }

  for (const url of unlabeledUrls) {
    const nextEmpty = allowedKeys.find((k) => !result[k]);
    if (nextEmpty) {
      result[nextEmpty] = url;
    }
  }

  const matchedCount = Object.values(result).filter(Boolean).length;
  return { parsed: result, matchedCount };
}

export function getEditorOvenStyleForChar(
  char?: Pick<Character, 'genre' | 'tags' | 'charMode'> | null
): {
  title: string;
  subtitle: string;
  shadowMode: boolean;
} {
  const mood = detectCharacterMood(char);
  if (mood === 'midnight') {
    return {
      title: 'Lò Nướng Trăng Khuyết',
      subtitle: 'Ngọn lửa tím huyền bí đang phong ấn hào quang & ấn sáp đêm khuya...',
      shadowMode: true,
    };
  }
  if (mood === 'royal') {
    return {
      title: 'Lò Nướng Hoàng Gia Pha Lê',
      subtitle: 'Đang rắc bụi vàng ánh sao và đóng dấu sáp cung đình lên thẻ nhân vật...',
      shadowMode: false,
    };
  }
  if (mood === 'playful') {
    return {
      title: 'Lò Nướng Kẹo Cầu Vồng',
      subtitle: 'Bọt đường lấp lánh và tiếng chuông vui nhộn đang hoàn thiện chiếc bánh mới...',
      shadowMode: false,
    };
  }
  return {
    title: 'Lò Nướng Phép Thuật Hoa Hồng',
    subtitle: 'Hương vani ngọt dịu và cánh hoa hồng đang ôm trọn trái tim nhân vật...',
    shadowMode: false,
  };
}
