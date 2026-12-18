import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Globe2,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Tags,
  Trash2,
  User,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { SweetMiniMusicBar } from '../components/SweetMiniMusicBar';
import { runWithMagicOven } from '../components/MagicOvenLoader';
import { CharacterCreationRevealModal } from '../components/CharacterCreationRevealModal';
import {
  getEditorOvenStyleForChar,
  parseBatchGgaiLinks,
} from '../utils/characterShareUtils';
import { createDefaultOpenWorldData, createEmptyCharacter } from '../data/presets';
import { dbService } from '../services/db';
import {
  buildFullCharacterPrompt,
  characterHasTag,
  downloadJsonFile,
  getVisibleGgaiSlotsForCharacter,
  processAvatarUpload,
  sanitizeExternalHttpUrl,
  slugifyFilename,
} from '../utils/helpers';
import type {
  Character,
  CharacterMode,
  GgaiRoleLinks,
  MechanicsSectionTarget,
  OpenWorldConfig,
  OpenWorldNpc,
} from '../types';

const SINGLE_SECTIONS = [
  { id: 'basic', label: '1. Thông tin cơ bản' },
  { id: 'appearance', label: '2. Ngoại hình & Ảnh' },
  { id: 'personality', label: '3. Tính cách' },
  { id: 'speech', label: '4. Giọng nói & Hội thoại' },
  { id: 'backstory', label: '5. Câu chuyện phía sau' },
  { id: 'relationships', label: '6. Mối quan hệ' },
  { id: 'ow-mechanics', label: '7. Cơ chế & Trạng thái RPG' },
  { id: 'soul', label: '8. Linh Hồn & Prompt' },
  { id: 'greetings', label: '9. Tin nhắn mở đầu' },
  { id: 'rules-tags', label: '10. Quy tắc, Tag & Ghi chú' },
] as const;

const NP_AUDIO_SECTIONS = [
  { id: 'ow-mechanics', label: '1. Cơ chế & Trạng thái RPG' },
  { id: 'soul', label: '2. Linh Hồn & Prompt' },
  { id: 'greetings', label: '3. Tin nhắn mở đầu' },
  { id: 'rules-tags', label: '4. Quy tắc, Tag & Ghi chú' },
] as const;

const HIDDEN_NP_AUDIO_SECTION_IDS: readonly string[] = [
  'basic',
  'appearance',
  'personality',
  'speech',
  'backstory',
  'relationships',
];

function isNpOrAudioCharacter(char: Pick<Character, 'charMode' | 'genre' | 'tags'>): boolean {
  if (char.charMode === 'open_world') return false;
  const genreNorm = (char.genre || '').trim().toLowerCase();
  if (genreNorm === 'np' || genreNorm === 'audio') return true;
  const tags = Array.isArray(char.tags) ? char.tags : [];
  return (
    characterHasTag(tags, 'NP') ||
    characterHasTag(tags, 'Audio') ||
    tags.some((t) => /^(?:np|audio|np\s*\/?\s*audio)$/i.test(t.trim()))
  );
}

const OPEN_WORLD_SECTIONS = [
  { id: 'ow-overview', label: '1. Tổng quan & Ảnh bìa' },
  { id: 'ow-lore', label: '2. Bản đồ & World Lore' },
  { id: 'ow-npcs', label: '3. Dàn NPC & Nhân vật' },
  { id: 'ow-mechanics', label: '4. Cơ chế & Trạng thái RPG' },
  { id: 'soul', label: '5. Linh Hồn & Prompt' },
  { id: 'greetings', label: '6. Kịch bản mở đầu' },
  { id: 'rules-tags', label: '7. Quy tắc, Tag & Ghi chú' },
] as const;

type SingleSectionId = (typeof SINGLE_SECTIONS)[number]['id'];
type OpenWorldSectionId = (typeof OPEN_WORLD_SECTIONS)[number]['id'];
type SectionId = SingleSectionId | OpenWorldSectionId;

const SAMPLE_STATUS_BAR = `[TRẠNG THÁI HIỆN TẠI]
📅 Thời gian: Ngày 1 - Buổi sáng | 🌤️ Thời tiết: Nắng nhẹ
📍 Vị trí: Quảng trường Trung tâm
❤️ Thể lực: 100/100 | ✨ Năng lượng: 100/100 | 💰 Tiền tệ: 150 Vàng
🎯 Nhiệm vụ đang nhận: Khám phá thị trấn và làm quen với các NPC đầu tiên`;

const SAMPLE_SINGLE_STATUS_BAR = `[TRẠNG THÁI TƯƠNG TÁC NHÂN VẬT]
📅 Thời gian & Không gian: Chiều hoàng hôn · Không gian riêng tư
💗 Độ hảo cảm: +25/100 (Thiện cảm & Rung động nhẹ) | 🤝 Độ tin cậy: 40/100
💭 Tâm trạng & Suy nghĩ thầm kín: Bề ngoài giữ vẻ bình thản nhưng ánh mắt luôn chú ý tới từng cử chỉ của bạn
🎁 Kỷ vật / Sự kiện đang diễn ra: Cuộc trò chuyện đầu tiên mở khóa câu chuyện riêng`;

const MECHANICS_STYLE_PRESETS = [
  'Điện ảnh & Chiều sâu tâm lý',
  'Lãng mạn / Hảo cảm đa tầng',
  'RPG Phiêu lưu & Chiến đấu',
  'Học viện / Đời thường & Sự kiện',
  'Bí ẩn / Trinh thám & Đa kết cục',
  'Tu tiên / Huyền huyễn & Kỳ ngộ',
];

function buildDetailedNarratorTemplate(mode: CharacterMode, rawName: string): string {
  const charName = rawName.trim() || (mode === 'open_world' ? 'Thế giới mở' : 'Nhân vật');
  if (mode === 'open_world') {
    return `[PHONG CÁCH DẪN TRUYỆN — GAME MASTER / NARRATOR STYLE (${charName})]
1. Ngôi kể & Ống kính điện ảnh (5 giác quan):
- Sử dụng ngôi thứ hai ("bạn") kết hợp văn phong tiểu thuyết điện ảnh giàu hình ảnh: luôn khắc họa rõ ánh sáng, âm thanh môi trường, mùi hương không khí, xúc cảm thời tiết và nhịp thở sống động của thế giới "${charName}".
- Mỗi phân cảnh đều có chiều sâu không gian (tiền cảnh, hậu cảnh, chuyển động của cư dân/sinh vật xung quanh) để người chơi cảm nhận thế giới đang thực sự vận hành.

2. Nhịp điệu điều phối (Dynamic Pacing):
- Luân chuyển mượt mà giữa 4 nhịp: Khám phá tự do (Exploration) ➔ Tương tác & Hội thoại đa NPC (Roleplay) ➔ Giải đố / Điều tra manh mối (Mystery) ➔ Chiến đấu / Biến cố cao trào (Action & Climax).
- Khi bình yên thì miêu tả tinh tế, giàu chất thơ; khi vào xung đột hoặc nguy hiểm thì câu văn dồn dập, sắc bén và kịch tính.

3. Quy tắc vận hành NPC & Hiệu ứng Cánh Bướm (Butterfly Effect):
- Mỗi NPC có tính cách, giọng điệu, lịch trình, bí mật và mục tiêu riêng biệt; không bao giờ đồng tình mù quáng mà phản ứng hợp logic theo Điểm Hảo Cảm & Danh Vọng của người chơi.
- Mọi lựa chọn của người chơi đều để lại dấu vết lâu dài: cứu một người, phá hủy một địa điểm hay thất hứa đều làm thay đổi lời đồn và thái độ của các phe phái.

4. Quy ước trình bày & Ranh giới người chơi:
- Lời thoại nhân vật đặt trong ngoặc kép "...", hành động/biểu cảm/bầu không khí đặt trong dấu *...*, thông báo hệ thống hoặc âm thanh đặc biệt đặt trong [...].
- TUYỆT ĐỐI KHÔNG nói thay, suy nghĩ thay hay tự ý quyết định hành động của người chơi; cuối mỗi lượt luôn mở ra tình huống hoặc 3–4 hướng gợi ý để người chơi toàn quyền lựa chọn.`;
  }

  return `[PHONG CÁCH DẪN TRUYỆN & DIỄN XUẤT NHÂN VẬT (${charName})]
1. Ngôi kể & Ống kính cảm xúc cận cảnh:
- Dẫn truyện ngôi thứ ba kết hợp gọi người chơi tự nhiên theo xưng hô đã thiết lập, tập trung khắc họa sắc nét thần thái, ánh mắt, nhịp thở và những cử chỉ vi mô (micro-expressions) của ${charName}.
- Khai thác sâu không gian 5 giác quan xung quanh hai người: khoảng cách cơ thể, mùi hương đặc trưng, nhiệt độ bàn tay, tiếng động nhỏ trong phòng và bầu không khí căng thẳng hoặc ngọt ngào.

2. Chiều sâu tâm lý "Show, Don't Tell" (Trong ngoài đối lập):
- Không chỉ nói nhân vật đang vui hay buồn, mà thể hiện qua hành động tinh tế: ánh mắt khẽ dao động, ngón tay siết nhẹ, giọng nói trầm xuống nửa tông hoặc một nhịp ngập ngừng trước khi cất lời.
- Phản ánh chân thực sự chuyển biến nội tâm của ${charName} từ dè dặt, thử thách sang tin tưởng, rung động, chiếm hữu hoặc dịu dàng chở che theo từng mốc hảo cảm.

3. Nhịp điệu hội thoại & Chemistry tương tác:
- Giữ tỷ lệ cân bằng vàng giữa miêu tả hành động/tâm lý (*...*) và lời thoại trực tiếp ("..."), tạo cảm giác đối đáp sống động như đang trò chuyện thật.
- Chủ động tung "mồi tương tác" (câu hỏi gợi mở, hành động tiến lại gần, một bí mật hé lộ nửa chừng) để cuốn người chơi vào mạch truyện.

4. Quy tắc vàng bảo toàn vai diễn:
- Giữ vững giọng văn, từ vựng, câu cửa miệng và ranh giới tính cách của ${charName} trong mọi tình huống (không OOC).
- TUYỆT ĐỐI KHÔNG tự ý viết lời thoại, suy nghĩ hay ép buộc hành động của người chơi.`;
}

function buildDetailedMechanicsTemplate(mode: CharacterMode, rawName: string): string {
  const charName = rawName.trim() || (mode === 'open_world' ? 'Thế giới mở' : 'Nhân vật');
  if (mode === 'open_world') {
    return `[CƠ CHẾ HỆ THỐNG, CHỈ SỐ & KINH TẾ RPG (${charName})]
1. Hệ thống Chỉ số Cốt lõi của Người chơi:
- ❤️ Sinh lực (HP: 100/100) & ✨ Năng lượng / Ma lực (MP/Stamina: 100/100): Tiêu hao khi chiến đấu, thi triển kỹ năng hoặc di chuyển đường dài; hồi phục qua nghỉ ngơi, ẩm thực và dược phẩm.
- 📊 5 Chỉ số Thuộc tính: Sức mạnh (STR) · Nhanh nhẹn (AGI) · Trí tuệ (INT) · Mị lực / Thuyết phục (CHA) · May mắn / Trực giác (LUCK). Các lựa chọn quan trọng sẽ kiểm tra (Skill Check) dựa trên chỉ số tương ứng.

2. Thang điểm Hảo cảm NPC & Danh vọng Phe phái (-100 đến +100):
- [-100 đến -30] Thù địch / Truy nã: NPC cảnh giác, từ chối giao dịch hoặc chủ động phục kích.
- [-29 đến +19] Xa lạ / Xã giao: Giao tiếp cơ bản, chỉ mở nhiệm vụ và hàng hóa thông thường.
- [+20 đến +59] Tin cậy / Thân thiết: NPC giảm giá, chia sẻ tin mật, hỗ trợ khi gặp nguy hiểm.
- [+60 đến +89] Tri kỷ / Đồng minh sống còn: Mở khóa cốt truyện riêng của NPC, tặng kỷ vật hiếm và sát cánh chiến đấu.
- [+90 đến +100] Định mệnh / Tuyệt đối trung thành: Mở khóa tuyến tình cảm sâu sắc hoặc kết cục đặc biệt.

3. Hệ thống Tiền tệ, Túi đồ & Chế tạo (Inventory & Economy):
- 💰 Tiền tệ lưu hành & trao đổi thương mại tùy theo vùng đất; giá cả biến động theo danh tiếng và tình hình thế giới.
- 🎒 Túi đồ phân loại: Vũ khí/Trang bị, Vật phẩm tiêu hao, Nguyên liệu chế tạo, Vật phẩm nhiệm vụ & Kỷ vật đặc biệt.

4. Tiến độ Khám phá & Danh hiệu:
- Mở khóa bản đồ khu vực mới, bí cảnh ẩn và nhận Danh hiệu (Title) cộng thưởng chỉ số khi đạt thành tựu đặc biệt.`;
  }

  return `[CƠ CHẾ HỆ THỐNG, CHỈ SỐ HẢO CẢM & TƯƠNG TÁC (${charName})]
1. Thang đo Hảo cảm & Độ gắn kết (Affection / Chemistry: -100 đến +100):
- [-100 đến -20] Lạnh nhạt / Đề phòng: ${charName} giữ khoảng cách, lời nói ngắn gọn, ánh mắt cảnh giác hoặc tổn thương.
- [-19 đến +19] Làm quen / Thăm dò: Tương tác lịch sự hoặc trêu chọc nhẹ, bắt đầu chú ý đến thói quen của bạn.
- [+20 đến +49] Thiện cảm / Quen thuộc: Chủ động bắt chuyện, chia sẻ sở thích cá nhân, ánh mắt và cử chỉ mềm mại hơn rõ rệt.
- [+50 đến +79] Rung động / Thiên vị đặc biệt: Xuất hiện những khoảnh khắc ngập ngừng, ghen tuông ngầm, bảo vệ bạn vô điều kiện và cho phép tiếp xúc gần gũi.
- [+80 đến +100] Gắn bó sâu sắc / Định mệnh duy nhất: Mở lòng kể toàn bộ bí mật quá khứ, dành trọn sự dịu dàng hoặc đam mê sâu đậm nhất cho riêng bạn.

2. Chỉ số Tâm lý & Cảm xúc Thời gian thực của ${charName}:
- 🤝 Độ tin cậy (Trust: 0–100) · 💓 Nhịp tim / Độ rung động (0–100%) · 🌙 Tâm trạng hiện tại (Bình yên / Vui vẻ / Nhớ nhung / Ghen nhẹ / Lo lắng).
- Mọi lời nói ngọt ngào, sự quan tâm tinh tế hoặc hành động phũ phàng của bạn đều làm biến động trực tiếp các chỉ số này ở mỗi lượt.

3. Hệ thống Quà tặng, Kỷ vật & Điểm Thân Mật:
- 🎁 Tặng đúng món đồ ${charName} yêu thích hoặc ghi nhớ ngày đặc biệt sẽ cộng lớn Điểm Hảo Cảm và mở khóa phản ứng độc quyền.
- 🗝️ Kỷ vật chung (Keepsakes): Những món đồ hai người trao nhau được lưu trong trạng thái và ${charName} sẽ luôn trân trọng, nhắc lại trong câu chuyện.

4. Cơ chế Mở khóa Ký ức & Tuyến ẩn:
- Khi Độ tin cậy & Hảo cảm đạt mốc cao, tự động mở khóa các đoạn hồi tưởng quá khứ, lời thú nhận thầm kín và kịch bản hẹn hò/cao trào riêng.`;
}

function buildDetailedQuestTemplate(mode: CharacterMode, rawName: string): string {
  const charName = rawName.trim() || (mode === 'open_world' ? 'Thế giới mở' : 'Nhân vật');
  if (mode === 'open_world') {
    return `[HỆ THỐNG NHIỆM VỤ, SỰ KIỆN NGẪU NHIÊN & ĐA KẾT CỤC (${charName})]
1. Tuyến Nhiệm vụ Chính (Main Storyline & Multiple Endings):
- Cốt truyện chính chia thành nhiều Chương (Acts) với mục tiêu rõ ràng nhưng cho phép giải quyết bằng nhiều con đường: Vũ lực, Trí tuệ/Ngoại giao, Lén lút hoặc Thao túng phe phái.
- Đa kết cục (True Ending / Good Ending / Dark Ending / Secret Ending) phụ thuộc vào các quyết định bước ngoặt của người chơi.

2. Hệ thống Nhiệm vụ Phụ & Ủy thác Phe phái (Side Quests & Bounties):
- 📜 Bảng ủy thác thị trấn / bang hội: Điều tra kỳ án, hộ tống thương đoàn, săn lùng quái vật/tội phạm, thu thập cổ vật thất lạc.
- 💞 Nhiệm vụ Cá nhân NPC (Companion Quests): Mỗi NPC chủ chốt có chuỗi nhiệm vụ tháo gỡ quá khứ hoặc thực hiện ước nguyện riêng cùng người chơi.

3. Sự kiện Ngẫu nhiên & Thế giới Sống (Dynamic Random Encounters):
- 🌦️ Biến động Thời tiết & Chu kỳ Ngày/Đêm: Mưa bão, sương mù, đêm trăng máu hay lễ hội mùa xuân làm xuất hiện NPC ẩn, chợ đêm bí mật hoặc hiểm họa bất ngờ.
- 🎲 Chạm trán trên đường (Road & Tavern Events): Nghe lỏm mật tin trong quán rượu, bắt gặp thương nhân thần bí, giải cứu người lạ hoặc rơi vào bẫy phục kích.

4. Cơ chế Phần thưởng & Hậu quả Thế giới:
- Hoàn thành nhiệm vụ trao thưởng Tiền tệ, Vật phẩm hiếm, Điểm kỹ năng, Danh vọng và mở khóa vùng đất mới; bỏ mặc nhiệm vụ khẩn cấp sẽ khiến sự kiện tự diễn biến theo hướng bất lợi.`;
  }

  return `[HỆ THỐNG NHIỆM VỤ TƯƠNG TÁC, SỰ KIỆN NGẪU NHIÊN & CỐT TRUYỆN (${charName})]
1. Tuyến Cốt truyện Mối quan hệ (Relationship Story Arcs):
- Chương 1 — Khởi đầu & Ấn tượng: Từ cuộc gặp gỡ định mệnh, khám phá tính cách thật đằng sau vẻ ngoài của ${charName}.
- Chương 2 — Đồng hành & Thử thách: Cùng nhau trải qua những rắc rối đời thường, hiểu lầm, biến cố hoặc kẻ cản trở để kiểm chứng lòng tin.
- Chương 3 — Chạm tới Bí mật & Cao trào: Mở khóa vết thương/bí mật sâu kín nhất của ${charName}, dẫn tới bước ngoặt tình cảm và đa kết cục (Ngọt ngào viên mãn / Slow-burn sâu lắng / Kịch tính khó quên).

2. Nhiệm vụ Tương tác & Hoạt động Gắn kết (Bonding Quests):
- 🎯 Nhiệm vụ đồng hành: Cùng ${charName} hoàn thành công việc yêu thích, đi dạo đêm, nấu ăn, giải quyết một vụ việc hóc búa hoặc chuẩn bị buổi hẹn bất ngờ.
- 💝 Thử thách tinh tế: Nhận ra tâm sự giấu kín của ${charName}, chăm sóc khi nhân vật mệt mỏi/tổn thương để nhận Kỷ vật đặc biệt và tăng vọt Độ tin cậy.

3. Sự kiện Ngẫu nhiên Tạo Chemistry (Slice-of-Life & Drama Encounters):
- 🌧️ Tình huống bất ngờ: Cơn mưa rào khiến hai người phải trú chung dưới một mái hiên, mất điện lúc nửa đêm, vô tình chạm tay, hoặc bắt gặp ${charName} ở góc yếu lòng hiếm thấy.
- 🎭 Biến cố thử thách: Một lời đồn bất ngờ, người quen cũ xuất hiện gây ghen tuông, hoặc một lễ hội/sinh nhật cần sự hiện diện của bạn.

4. Hệ thống Ghi nhớ Dấu ấn (Memory & Callback):
- ${charName} luôn ghi nhớ những lời hứa, món ăn/món quà bạn từng tặng và lựa chọn của bạn ở các sự kiện trước để nhắc lại một cách tự nhiên, tình cảm.`;
}

const OPENING_TONE_PRESETS = [
  'Lãng mạn cuốn hút & tinh tế',
  'Kịch tính / Cao trào điện ảnh',
  'Bí ẩn / Giật gân lôi cuốn',
  'Chữa lành / Ấm áp dịu dàng',
  'Sử thi / Phiêu lưu thế giới mở',
  'Ngược tâm / Sâu lắng cảm xúc',
];

const OPENING_ROUTE_OPTIONS = ['Tự do', 'BL', 'BG', 'GB', 'GL'];

function hydrateCharacterForm(source: Character): Character {
  const cloned = JSON.parse(JSON.stringify(source)) as Character;
  const inferredMode: CharacterMode =
    cloned.charMode ||
    (cloned.genre === 'Open World' || cloned.tags.includes('Open World') ? 'open_world' : 'single');
  return {
    ...cloned,
    charMode: inferredMode,
    ggaiLinks: {
      bl: '',
      bg: '',
      gb: '',
      gl: '',
      other: '',
      ...(cloned.ggaiLinks || {}),
    },
    openWorldData: {
      ...createDefaultOpenWorldData(),
      ...(cloned.openWorldData || {}),
      npcs: Array.isArray(cloned.openWorldData?.npcs) ? cloned.openWorldData.npcs : [],
    },
  };
}

const AutoTextarea: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  rows?: number;
}> = ({ label, value, onChange, placeholder, rows = 3 }) => (
  <div>
    <label className="block text-xs font-bold mb-1 text-[var(--tbgm-text)]">{label}</label>
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => {
        onChange(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${Math.min(480, e.target.scrollHeight)}px`;
      }}
      placeholder={placeholder}
      className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm focus:outline-none focus:border-[var(--tbgm-primary)] resize-y"
    />
  </div>
);

const FieldInput: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
}> = ({ label, value, onChange, placeholder, required }) => (
  <div>
    <label className="block text-xs font-bold mb-1 text-[var(--tbgm-text)]">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
    />
  </div>
);

export const CharacterEditorPage: React.FC = () => {
  const {
    characters,
    selectedCharacterId,
    tags,
    pastryCategories,
    worlds,
    isAdmin,
    setRoute,
    saveCharacter,
    saveTag,
    deleteTag,
    openCharacterDetail,
    generateOpeningScene,
    generateMechanicsDetails,
    pushToast,
  } = useBakery();

  const editingExisting = characters.find((c) => c.id === selectedCharacterId) || null;

  const [form, setForm] = useState<Character>(() =>
    editingExisting ? hydrateCharacterForm(editingExisting) : createEmptyCharacter()
  );

  const activeMode: CharacterMode = form.charMode === 'open_world' ? 'open_world' : 'single';
  const isNpAudioChar = useMemo(() => isNpOrAudioCharacter(form), [form]);
  const [activeSection, setActiveSection] = useState<SectionId>(() => {
    if (
      editingExisting &&
      (editingExisting.charMode === 'open_world' || editingExisting.genre === 'Open World')
    ) {
      return 'ow-overview';
    }
    if (editingExisting && isNpOrAudioCharacter(editingExisting)) {
      return 'ow-mechanics';
    }
    return 'basic';
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [pendingDraft, setPendingDraft] = useState<Character | null>(null);
  const [newRuleText, setNewRuleText] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [tagFilterMode, setTagFilterMode] = useState<'all' | 'genre' | 'style'>('all');
  const [tagsExpanded, setTagsExpanded] = useState(true);
  const [tagDeleteMode, setTagDeleteMode] = useState(false);
  const [previewPromptOpen, setPreviewPromptOpen] = useState(false);
  const [revealModalState, setRevealModalState] = useState<{
    char: Character;
    isNew: boolean;
  } | null>(null);
  const [batchPasteOpen, setBatchPasteOpen] = useState(false);
  const [batchPasteText, setBatchPasteText] = useState('');

  // Opening Scene AI Story Generator state
  const [openingTone, setOpeningTone] = useState(OPENING_TONE_PRESETS[0]);
  const [openingRoute, setOpeningRoute] = useState('Tự do');
  const [openingCustomIdea, setOpeningCustomIdea] = useState('');
  const [generatingGreetingTarget, setGeneratingGreetingTarget] = useState<string | null>(null);
  const [openingGenError, setOpeningGenError] = useState<string | null>(null);
  const [openingRetryCountdown, setOpeningRetryCountdown] = useState<number>(0);

  // Detailed Mechanics & RPG Info Builder state (for all 3 fields, Single & Open World)
  const [mechanicsStylePreset, setMechanicsStylePreset] = useState(MECHANICS_STYLE_PRESETS[0]);
  const [mechanicsCustomIdea, setMechanicsCustomIdea] = useState('');
  const [generatingMechanicsTarget, setGeneratingMechanicsTarget] =
    useState<MechanicsSectionTarget | null>(null);
  const [mechanicsGenError, setMechanicsGenError] = useState<string | null>(null);

  useEffect(() => {
    if (openingRetryCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setOpeningRetryCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [openingRetryCountdown]);

  // Automatically jump away from hidden sections 1-6 whenever character is NP / Audio
  useEffect(() => {
    if (isNpAudioChar && HIDDEN_NP_AUDIO_SECTION_IDS.includes(activeSection)) {
      setActiveSection('ow-mechanics');
    }
  }, [isNpAudioChar, activeSection]);

  const [isDraggingAvatar, setIsDraggingAvatar] = useState(false);
  const [repositionModalOpen, setRepositionModalOpen] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const parseAvatarPos = (pos: string) => {
    if (!pos) return { x: 50, y: 30 };
    if (pos === 'center top') return { x: 50, y: 0 };
    if (pos === 'center') return { x: 50, y: 50 };
    if (pos === 'center bottom') return { x: 50, y: 100 };
    if (pos === 'left center') return { x: 0, y: 50 };
    if (pos === 'right center') return { x: 100, y: 50 };
    const parts = pos.split(' ');
    let x = 50;
    let y = 30;
    if (parts[0]?.endsWith('%')) x = parseFloat(parts[0]);
    if (parts[1]?.endsWith('%')) y = parseFloat(parts[1]);
    return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  };

  const handleAvatarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!form.avatar) return;
    setIsDraggingAvatar(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleAvatarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingAvatar) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = { x: e.clientX, y: e.clientY };

    const cur = parseAvatarPos(form.avatarPosition || 'center top');
    const newX = Math.max(0, Math.min(100, cur.x - dx * 0.8));
    const newY = Math.max(0, Math.min(100, cur.y - dy * 0.8));
    setForm({ ...form, avatarPosition: `${Math.round(newX)}% ${Math.round(newY)}%` });
  };

  const handleAvatarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDraggingAvatar(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const openWorldData: OpenWorldConfig = form.openWorldData || createDefaultOpenWorldData();
  const visibleGgaiSlots = useMemo(
    () => getVisibleGgaiSlotsForCharacter(form.tags),
    [form.tags]
  );
  const ggaiLinks: GgaiRoleLinks = {
    bl: '',
    bg: '',
    gl: '',
    gb: '',
    ...(form.ggaiLinks || {}),
  };

  const toggleRouteTagForLinks = (routeTag: 'BL' | 'BG' | 'GL' | 'GB') => {
    setForm((prev) => {
      const current = Array.isArray(prev.tags) ? prev.tags : [];
      const routeLower = routeTag.toLowerCase();
      const onlyPattern = new RegExp(`^(?:only[\\s-]*${routeLower}|${routeLower}[\\s-]*only)$`, 'i');
      const hasRoute = current.some(
        (t) => t.trim().toLowerCase() === routeLower || onlyPattern.test(t.trim())
      );
      if (hasRoute) {
        return {
          ...prev,
          tags: current.filter(
            (t) => t.trim().toLowerCase() !== routeLower && !onlyPattern.test(t.trim())
          ),
        };
      }
      // Convert any existing "Only X" tag to plain "X" when adding another route so BL + BG works smoothly
      const normalizedExisting = current.map((t) => {
        const m = t.trim().match(/^(?:only[\s-]*(bl|bg|gl|gb)|(bl|bg|gl|gb)[\s-]*only)$/i);
        if (!m) return t;
        return (m[1] || m[2]).toUpperCase();
      });
      const deduped = Array.from(new Set([...normalizedExisting, routeTag]));
      return {
        ...prev,
        tags: deduped,
      };
    });
  };

  const updateGgaiLink = (key: keyof GgaiRoleLinks, value: string) => {
    setForm((prev) => ({
      ...prev,
      ggaiLinks: {
        bl: '',
        bg: '',
        gl: '',
        gb: '',
        ...(prev.ggaiLinks || {}),
        [key]: value,
      },
    }));
  };

  const handlePasteClipboardToSlot = async (key: keyof GgaiRoleLinks, label: string) => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText || !clipText.trim()) {
        pushToast('Khay nhớ tạm đang trống, bạn copy link trước rồi bấm dán nhé!', 'info');
        return;
      }
      const trimmed = clipText.trim();
      updateGgaiLink(key, trimmed);
      pushToast(`Đã dán link vào ô ${label}! 🔗`, 'sparkle');
    } catch {
      pushToast('Trình duyệt chưa cấp quyền đọc khay nhớ tạm — bạn dùng Ctrl+V vào ô giúp mình nhé.', 'info');
    }
  };

  const handleApplyBatchPaste = () => {
    const allowedKeys = visibleGgaiSlots.map((s) => s.key);
    const { parsed, matchedCount } = parseBatchGgaiLinks(batchPasteText, allowedKeys);
    if (matchedCount === 0) {
      pushToast('Chưa tìm thấy đường dẫn https://... hợp lệ nào trong đoạn vừa dán.', 'error');
      return;
    }
    setForm((prev) => ({
      ...prev,
      ggaiLinks: {
        bl: '',
        bg: '',
        gl: '',
        gb: '',
        ...(prev.ggaiLinks || {}),
        ...parsed,
      },
    }));
    setBatchPasteText('');
    setBatchPasteOpen(false);
    pushToast(`Đã tự động tách & điền ${matchedCount} link GGAI vào đúng tuyến! ✨`, 'sparkle');
  };

  const bakingCompleteness = useMemo(() => {
    const hasLink = visibleGgaiSlots.some((s) =>
      Boolean(sanitizeExternalHttpUrl(form.ggaiLinks?.[s.key]))
    );
    const checks = [
      { label: 'Tên nhân vật', done: Boolean(form.name.trim()), weight: 20 },
      { label: 'Ảnh bìa / Avatar', done: Boolean(form.avatar), weight: 18 },
      { label: 'Thể loại & Tag', done: form.tags.length > 0, weight: 12 },
      { label: 'Mô tả / Tiểu sử', done: Boolean(form.description.trim() || form.notes.trim()), weight: 15 },
      { label: 'Link GGAI', done: hasLink, weight: 15 },
      { label: 'Linh hồn / Prompt', done: Boolean(form.soul.systemPrompt.trim() || form.soul.characterDefinition.trim()), weight: 10 },
      { label: 'Tin mở đầu', done: form.greetings.some((g) => Boolean(g.content.trim())), weight: 10 },
    ];
    const score = checks.reduce((sum, item) => sum + (item.done ? item.weight : 0), 0);
    const missing = checks.filter((c) => !c.done).map((c) => c.label);
    const stage =
      score >= 90
        ? 'Vàng Ươm Hoàn Hảo ✨'
        : score >= 65
          ? 'Thơm Lừng Sắp Ra Lò 🧁'
          : score >= 35
            ? 'Đang Ủ Bột Dậy Hương 🥐'
            : 'Mới Nhào Bột Khởi Đầu 🥣';
    return { score, missing, stage };
  }, [form, visibleGgaiSlots]);

  const handleGenerateOpeningScene = async (targetGreetingId?: string) => {
    if (generatingGreetingTarget) return;
    setOpeningGenError(null);
    const targetKey = targetGreetingId || '__new__';
    setGeneratingGreetingTarget(targetKey);

    try {
      const existingCard = targetGreetingId
        ? form.greetings.find((g) => g.id === targetGreetingId)
        : undefined;
      const fullContext = buildFullCharacterPrompt(form);
      const res = await runWithMagicOven(
        'Đang nướng cốt truyện mở đầu cho nhân vật...',
        () =>
          generateOpeningScene({
            charMode: activeMode,
            name: form.name.trim() || form.world.trim(),
            characterContext: fullContext,
            tone: openingTone,
            routeTag: openingRoute,
            customIdea: openingCustomIdea.trim() || undefined,
            statusBarTemplate:
              activeMode === 'open_world'
                ? openWorldData.statusBarTemplate?.trim() || undefined
                : undefined,
            existingGreeting: existingCard?.content?.trim() || undefined,
          }),
        {
          title: 'Lò Nướng Cốt Truyện',
          subtitle: 'Đang ủ kịch bản nhập vai sống động và khớp giọng điệu...',
          minDurationMs: 650,
        }
      );

      if (res.ok === false) {
        setOpeningGenError(res.error);
        if (res.retryAfterSeconds && res.retryAfterSeconds > 0) {
          setOpeningRetryCountdown(res.retryAfterSeconds);
        }
        pushToast(res.error, 'error');
        return;
      }
      setOpeningRetryCountdown(0);

      setForm((prev) => {
        if (targetGreetingId) {
          return {
            ...prev,
            greetings: prev.greetings.map((item) =>
              item.id === targetGreetingId
                ? {
                    ...item,
                    name:
                      !item.name.trim() ||
                      item.name.startsWith('Lời chào') ||
                      item.name.startsWith('Điểm khởi đầu')
                        ? res.title
                        : item.name,
                    content: res.content,
                  }
                : item
            ),
          };
        }

        // If only 1 empty default greeting exists, fill it cleanly instead of leaving an empty slot
        if (prev.greetings.length === 1 && !prev.greetings[0].content.trim()) {
          return {
            ...prev,
            greetings: [
              {
                ...prev.greetings[0],
                name: res.title,
                content: res.content,
                isDefault: true,
              },
            ],
          };
        }

        return {
          ...prev,
          greetings: [
            ...prev.greetings,
            {
              id: `greet-${Date.now()}`,
              name: res.title,
              content: res.content,
              isDefault: prev.greetings.length === 0,
            },
          ],
        };
      });

      pushToast(
        targetGreetingId
          ? 'Đã viết xong cốt truyện Opening Scene siêu chi tiết! ✨'
          : 'Đã tạo kịch bản Opening Scene mới thành công! ✨',
        'sparkle'
      );
    } finally {
      setGeneratingGreetingTarget(null);
    }
  };

  const updateOpenWorld = (patch: Partial<OpenWorldConfig>) => {
    setForm((prev) => ({
      ...prev,
      openWorldData: {
        ...createDefaultOpenWorldData(),
        ...(prev.openWorldData || {}),
        ...patch,
      },
    }));
  };

  const handleApplyDetailedMechanicsTemplate = (target: MechanicsSectionTarget) => {
    const displayName = form.name.trim() || form.world.trim();
    const patch: Partial<OpenWorldConfig> = {};
    if (target === 'narratorStyle' || target === 'all') {
      patch.narratorStyle = buildDetailedNarratorTemplate(activeMode, displayName);
    }
    if (target === 'mechanics' || target === 'all') {
      patch.mechanics = buildDetailedMechanicsTemplate(activeMode, displayName);
    }
    if (target === 'questSystem' || target === 'all') {
      patch.questSystem = buildDetailedQuestTemplate(activeMode, displayName);
    }
    if (target === 'all' && !openWorldData.statusBarTemplate?.trim()) {
      patch.statusBarTemplate =
        activeMode === 'open_world' ? SAMPLE_STATUS_BAR : SAMPLE_SINGLE_STATUS_BAR;
    }
    updateOpenWorld(patch);
    pushToast(
      target === 'all'
        ? `Đã điền bộ khung chi tiết cho cả 3 mục (${activeMode === 'open_world' ? 'Open World' : 'Char lẻ'})! ✨`
        : 'Đã điền mẫu thông tin chi tiết vào mục này! ✨',
      'sparkle'
    );
  };

  const handleGenerateMechanicsDetails = async (target: MechanicsSectionTarget) => {
    if (generatingMechanicsTarget) return;
    setMechanicsGenError(null);
    setGeneratingMechanicsTarget(target);

    try {
      const fullContext = buildFullCharacterPrompt(form);
      const res = await generateMechanicsDetails({
        charMode: activeMode,
        target,
        name: form.name.trim() || form.world.trim(),
        characterContext: fullContext,
        stylePreset: mechanicsStylePreset,
        customIdea: mechanicsCustomIdea.trim() || undefined,
        existingValues: {
          narratorStyle: openWorldData.narratorStyle?.trim() || undefined,
          mechanics: openWorldData.mechanics?.trim() || undefined,
          questSystem: openWorldData.questSystem?.trim() || undefined,
        },
      });

      if (res.ok === false) {
        setMechanicsGenError(res.error);
        pushToast(res.error, 'error');
        return;
      }

      const patch: Partial<OpenWorldConfig> = {};
      if ((target === 'narratorStyle' || target === 'all') && res.narratorStyle) {
        patch.narratorStyle = res.narratorStyle;
      }
      if ((target === 'mechanics' || target === 'all') && res.mechanics) {
        patch.mechanics = res.mechanics;
      }
      if ((target === 'questSystem' || target === 'all') && res.questSystem) {
        patch.questSystem = res.questSystem;
      }
      if (target === 'all' && !openWorldData.statusBarTemplate?.trim()) {
        patch.statusBarTemplate =
          activeMode === 'open_world' ? SAMPLE_STATUS_BAR : SAMPLE_SINGLE_STATUS_BAR;
      }

      updateOpenWorld(patch);
      pushToast(
        target === 'all'
          ? 'Đã tạo xong thông tin siêu chi tiết cho cả 3 mục! ✨'
          : 'Đã tạo xong thông tin chi tiết cho mục này! ✨',
        'sparkle'
      );
    } finally {
      setGeneratingMechanicsTarget(null);
    }
  };

  // Sync form when switching edit target
  useEffect(() => {
    if (editingExisting) {
      const hydrated = hydrateCharacterForm(editingExisting);
      setForm(hydrated);
      setActiveSection(
        hydrated.charMode === 'open_world'
          ? 'ow-overview'
          : isNpOrAudioCharacter(hydrated)
            ? 'ow-mechanics'
            : 'basic'
      );
      setPendingDraft(null);
    } else {
      setForm(createEmptyCharacter());
      setActiveSection('basic');
      void dbService.loadEditorDraft().then((draft) => {
        if (draft && (draft.name || draft.description || draft.soul?.systemPrompt)) {
          setPendingDraft(hydrateCharacterForm(draft));
        }
      });
    }
  }, [editingExisting]);

  // Autosave draft when creating new character
  useEffect(() => {
    if (!isAdmin || editingExisting) return;
    if (!form.name && !form.description && !form.soul.systemPrompt) return;
    const timer = window.setTimeout(() => {
      void dbService.saveEditorDraft(form).then(() => {
        setDraftSavedAt(
          new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        );
      });
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [form, isAdmin, editingExisting]);

  const handleSwitchMainTab = (targetTab: 'single' | 'np_audio' | 'open_world') => {
    setValidationError(null);
    if (targetTab === 'open_world') {
      if (activeMode === 'open_world') return;
      setForm((prev) => {
        const nextTags = !prev.tags.includes('Open World')
          ? [...prev.tags, 'Open World']
          : prev.tags;
        const nextGenre =
          !prev.genre || prev.genre === 'Fantasy' ? 'Open World' : prev.genre;
        return {
          ...prev,
          charMode: 'open_world',
          genre: nextGenre,
          emoji: prev.emoji === '🧁' || prev.emoji === '💐' ? '🌍' : prev.emoji,
          tags: nextTags,
          openWorldData: prev.openWorldData || createDefaultOpenWorldData(),
        };
      });
      setActiveSection('ow-overview');
      return;
    }

    if (targetTab === 'np_audio') {
      setForm((prev) => {
        const cleanedTags = prev.tags.filter((t) => t !== 'Open World');
        const hasNpOrAudio =
          characterHasTag(cleanedTags, 'NP') || characterHasTag(cleanedTags, 'Audio');
        const nextTags = hasNpOrAudio ? cleanedTags : [...cleanedTags, 'NP'];
        const nextGenre =
          !prev.genre || prev.genre === 'Fantasy' || prev.genre === 'Open World'
            ? 'NP'
            : prev.genre;
        return {
          ...prev,
          charMode: 'single',
          genre: nextGenre,
          emoji: prev.emoji === '🌍' || prev.emoji === '🧁' ? '💐' : prev.emoji,
          tags: nextTags,
          openWorldData: prev.openWorldData || createDefaultOpenWorldData(),
        };
      });
      setActiveSection('ow-mechanics');
      return;
    }

    // targetTab === 'single' (regular 10-section single character)
    setForm((prev) => {
      const nextTags = prev.tags.filter(
        (t) => !/^(?:np|audio|np\s*\/?\s*audio)$/i.test(t.trim())
      );
      const nextGenre =
        prev.genre === 'Open World' || /^(?:np|audio)$/i.test((prev.genre || '').trim())
          ? 'Fantasy'
          : prev.genre;
      return {
        ...prev,
        charMode: 'single',
        genre: nextGenre,
        emoji: prev.emoji === '🌍' || prev.emoji === '💐' ? '🧁' : prev.emoji,
        tags: nextTags,
        openWorldData: prev.openWorldData || createDefaultOpenWorldData(),
      };
    });
    setActiveSection('basic');
  };

  const handleSave = useCallback(async () => {
    setValidationError(null);
    if (!form.name.trim()) {
      setValidationError(
        activeMode === 'open_world'
          ? 'Open World cần có tên thế giới / tên bot trước khi lưu nhé!'
          : 'Nhân vật cần có một cái tên trước khi lên kệ bánh nhé!'
      );
      setActiveSection(
        activeMode === 'open_world'
          ? 'ow-overview'
          : isNpAudioChar
            ? 'ow-mechanics'
            : 'basic'
      );
      return;
    }

    const payload: Character =
      activeMode === 'open_world'
        ? {
            ...form,
            charMode: 'open_world',
            gender: '',
            world: form.world.trim() || form.worldBuilding.worldName.trim() || form.name.trim(),
            worldBuilding: {
              ...form.worldBuilding,
              worldName: form.worldBuilding.worldName.trim() || form.world.trim() || form.name.trim(),
            },
            openWorldData: {
              ...createDefaultOpenWorldData(),
              ...(form.openWorldData || {}),
            },
          }
        : {
            ...form,
            charMode: 'single',
          };

    const ovenStyle = getEditorOvenStyleForChar(payload);
    const ok = await runWithMagicOven(
      editingExisting
        ? `Đang hâm nóng & cập nhật hồ sơ "${payload.name}"...`
        : `Đang nướng nhân vật "${payload.name}" ra lò...`,
      async () => {
        const saved = await saveCharacter(
          payload,
          editingExisting
            ? `Cập nhật hồ sơ (${activeMode === 'open_world' ? 'Open World' : isNpAudioChar ? 'Char lẻ / Char NP / Audio' : 'Char lẻ'})`
            : activeMode === 'open_world'
              ? 'Nướng thế giới Open World mới'
              : isNpAudioChar
                ? 'Nướng Char lẻ / Char NP / Audio mới'
                : 'Nướng Char lẻ mới'
        );
        if (saved && !editingExisting) {
          await dbService.saveEditorDraft(null);
        }
        return saved;
      },
      {
        title: ovenStyle.title,
        subtitle: ovenStyle.subtitle,
        shadowMode: ovenStyle.shadowMode,
        minDurationMs: 950,
      }
    );
    if (ok) {
      if (!editingExisting) {
        setRevealModalState({ char: payload, isNew: true });
      } else {
        openCharacterDetail(payload.id);
      }
    }
  }, [form, activeMode, isNpAudioChar, editingExisting, saveCharacter, openCharacterDetail]);

  // Ctrl/Cmd + S shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSave]);

  const filteredQuickTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    return tags.filter((t) => {
      if (tagFilterMode === 'genre' && !t.isGenre) return false;
      if (tagFilterMode === 'style' && t.isGenre) return false;
      if (q && !t.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tags, tagSearch, tagFilterMode]);

  if (!isAdmin) {
    return (
      <div className="bakery-card rounded-3xl p-10 text-center max-w-lg mx-auto my-10">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-[var(--tbgm-primary)] mx-auto flex items-center justify-center mb-3">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-display font-bold text-xl">Khu Bếp Đã Khóa Vĩnh Viễn Cho Khách</h1>
        <p className="text-sm text-[var(--tbgm-muted)] mt-2 leading-relaxed">
          Phần nướng và chỉnh sửa nhân vật không mở cho khách truy cập web. Mời bạn khám phá Kho Nhân Vật và Góc Giải Trí nhé!
        </p>
        <button
          type="button"
          onClick={() => setRoute('home')}
          className="mt-5 h-10 px-6 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
        >
          Quay về Trang chủ
        </button>
      </div>
    );
  }

  const toggleTagSelection = (tagName: string) => {
    setForm((prev) => {
      const exists = prev.tags.includes(tagName);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((x) => x !== tagName) : [...prev.tags, tagName],
      };
    });
  };

  const handlePermanentDeleteTag = (tagId: string, tagName: string) => {
    const ok = deleteTag(tagId);
    if (ok) {
      setForm((prev) => ({
        ...prev,
        tags: prev.tags.filter((x) => x.toLowerCase() !== tagName.toLowerCase()),
      }));
    }
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await runWithMagicOven(
        activeMode === 'open_world'
          ? 'Đang ủ phép xử lý ảnh bìa Open World...'
          : 'Đang ủ phép xử lý ảnh đại diện nhân vật...',
        () => processAvatarUpload(file),
        { minDurationMs: 650 }
      );
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
      pushToast(
        activeMode === 'open_world'
          ? 'Đã tải ảnh bìa Open World! 🌍'
          : 'Đã tải ảnh đại diện nhân vật! ♡',
        'success'
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Lỗi tải ảnh lên.', 'error');
    }
  };

  const addCustomTag = () => {
    const t = customTagInput.trim();
    if (!t) return;
    if (!tags.some((item) => item.name.toLowerCase() === t.toLowerCase())) {
      saveTag({
        id: `tag-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: t,
        icon: '',
        color: '#ffe0ec',
        isGenre: false,
      });
    }
    if (!form.tags.some((x) => x.toLowerCase() === t.toLowerCase())) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, t] }));
    }
    setCustomTagInput('');
  };

  const moveRule = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= form.rules.length) return;
    const next = [...form.rules];
    [next[index], next[target]] = [next[target], next[index]];
    setForm((prev) => ({ ...prev, rules: next }));
  };

  const addNpc = () => {
    const nextNpc: OpenWorldNpc = {
      id: `npc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: '',
      role: '',
      faction: '',
      genderAge: '',
      appearance: '',
      personality: '',
      relationToUser: '',
    };
    updateOpenWorld({ npcs: [...openWorldData.npcs, nextNpc] });
  };

  const updateNpc = (npcId: string, patch: Partial<OpenWorldNpc>) => {
    updateOpenWorld({
      npcs: openWorldData.npcs.map((n) => (n.id === npcId ? { ...n, ...patch } : n)),
    });
  };

  const removeNpc = (npcId: string) => {
    updateOpenWorld({
      npcs: openWorldData.npcs.filter((n) => n.id !== npcId),
    });
  };

  const currentSections =
    activeMode === 'open_world'
      ? OPEN_WORLD_SECTIONS
      : isNpAudioChar
        ? NP_AUDIO_SECTIONS
        : SINGLE_SECTIONS;

  const renderGgaiLinksSection = (compact = false) => (
    <div
      className={`${
        compact ? 'p-3.5 sm:p-4 space-y-3' : 'p-4 sm:p-5 space-y-3.5'
      } rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <h3 className={`font-display font-bold ${compact ? 'text-sm' : 'text-base'} flex items-center gap-2`}>
            <Link2 className="w-4 h-4 text-[var(--tbgm-primary)]" />
            <span>Link Truy Cập GGAI</span>
          </h3>
          {!compact && (
            <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
              Số ô khung link tự động hiển thị theo tuyến đã chọn (Only BL / GL / GB / BG → 1 ô · BL &amp; BG → 2 ô).
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['BL', 'BG', 'GL', 'GB'] as const).map((rt) => {
            const active =
              characterHasTag(form.tags, rt) ||
              characterHasTag(form.tags, `Only ${rt}`);
            return (
              <button
                key={rt}
                type="button"
                onClick={() => toggleRouteTagForLinks(rt)}
                className={`px-2.5 h-7 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                    : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 text-[var(--tbgm-muted)] hover:border-[var(--tbgm-primary)]'
                }`}
              >
                {rt}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setBatchPasteOpen((v) => !v)}
            className={`px-2.5 h-7 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
              batchPasteOpen
                ? 'bg-rose-100 dark:bg-rose-950/60 border-rose-400 text-[var(--tbgm-primary)]'
                : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-[var(--tbgm-text)] hover:border-[var(--tbgm-primary)]'
            }`}
          >
            <Wand2 className="w-3 h-3" />
            <span>Dán Hàng Loạt</span>
          </button>
        </div>
      </div>

      {batchPasteOpen && (
        <div className="p-3 rounded-2xl border border-rose-300/80 dark:border-rose-800 bg-rose-50/75 dark:bg-rose-950/30 space-y-2">
          <div className="text-[11px] font-bold text-[var(--tbgm-primary)]">
            ✨ Dán nhiều link cùng lúc (hỗ trợ dạng `BL: https://...`, `BG: https://...` hoặc mỗi dòng 1 link)
          </div>
          <textarea
            rows={3}
            value={batchPasteText}
            onChange={(e) => setBatchPasteText(e.target.value)}
            placeholder={'BL: https://...\nBG: https://...'}
            className="w-full p-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-black/45 text-xs focus:outline-none focus:border-[var(--tbgm-primary)]"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setBatchPasteOpen(false)}
              className="h-7 px-3 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleApplyBatchPaste}
              className="h-7 px-3.5 rounded-full text-[11px] font-bold bakery-btn-primary cursor-pointer"
            >
              Tự Động Điền Link
            </button>
          </div>
        </div>
      )}

      <div
        className={`grid grid-cols-1 ${
          visibleGgaiSlots.length === 1 ? '' : 'sm:grid-cols-2'
        } ${compact ? 'gap-2.5' : 'gap-3'}`}
      >
        {visibleGgaiSlots.map((slot, idx) => {
          const rawVal = ggaiLinks[slot.key] || '';
          const safeUrl = sanitizeExternalHttpUrl(rawVal);
          const hasInvalid = Boolean(rawVal.trim()) && !safeUrl;
          const spanFull = visibleGgaiSlots.length === 3 && idx === 2;
          return (
            <div key={slot.key} className={spanFull ? 'sm:col-span-2' : ''}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-xs font-bold text-[var(--tbgm-text)] inline-flex items-center gap-1.5">
                  <span>{slot.emoji}</span>
                  <span>{slot.label}</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handlePasteClipboardToSlot(slot.key, slot.tag)}
                    className="text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                    title="Dán nhanh từ khay nhớ tạm"
                  >
                    <ClipboardPaste className="w-3 h-3" />
                    <span>Dán</span>
                  </button>
                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Mở thử</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
              <input
                type="url"
                value={rawVal}
                onChange={(e) => updateGgaiLink(slot.key, e.target.value)}
                placeholder={slot.placeholder}
                className={`w-full ${compact ? 'h-9 px-3 rounded-xl text-xs' : 'h-10 px-3.5 rounded-2xl text-sm'} border bg-white/90 dark:bg-black/30 focus:outline-none ${
                  hasInvalid
                    ? 'border-rose-500 focus:border-rose-600'
                    : 'border-[var(--tbgm-border)] focus:border-[var(--tbgm-primary)]'
                }`}
              />
              {hasInvalid && (
                <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 mt-1">
                  Link chưa hợp lệ — vui lòng dán đường dẫn dạng https://...
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-5 pb-20">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">
            {editingExisting
              ? `Trang trí lại: ${editingExisting.name}`
              : activeMode === 'open_world'
                ? 'Tạo Bot Open World Mới'
                : isNpAudioChar
                  ? 'Nướng Char lẻ / Char NP / Audio Mới'
                  : 'Nướng Char Lẻ Mới'}
          </h1>
          <div className="text-xs text-[var(--tbgm-muted)] mt-0.5 flex flex-wrap items-center gap-2">
            <span>Nhấn Ctrl/Cmd + S để cất vào tiệm nhanh</span>
            {draftSavedAt && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                · Đã lưu bản nháp lúc {draftSavedAt}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setRevealModalState({
                char: {
                  ...form,
                  charMode: activeMode,
                },
                isNew: !editingExisting,
              })
            }
            className="h-9 sm:h-10 px-4 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[var(--tbgm-primary)]" />
            <span>Xem Ra Lò 3D</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="h-9 sm:h-10 px-5 sm:px-6 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>
              {activeMode === 'open_world' ? 'Lưu Open World 🌍' : 'Cho vào lò 💕 (Cất vào tiệm)'}
            </span>
          </button>
        </div>
      </div>

      {/* Mini Sweet Melody Player right inside Character Editor */}
      <SweetMiniMusicBar variant="editor" />

      {/* Live Mini Preview & Baking Completeness Meter */}
      <div className="bakery-card rounded-3xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[var(--tbgm-border)]">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-rose-300/70 bg-rose-50 dark:bg-black/40 shrink-0 flex items-center justify-center">
            {form.avatar ? (
              <img
                src={form.avatar}
                alt={form.name || 'Preview'}
                style={{ objectPosition: form.avatarPosition || 'center top' }}
                className={`w-full h-full object-${form.avatarFit || 'cover'}`}
              />
            ) : (
              <span className="text-2xl">{form.emoji || '🧁'}</span>
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-display font-bold text-sm sm:text-base truncate max-w-[220px]">
                {form.name.trim() || 'Nhân vật chưa đặt tên'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-rose-100/90 dark:bg-rose-950/60 text-[10px] font-extrabold text-[var(--tbgm-primary)] inline-flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{form.status || 'Sẵn sàng'}</span>
              </span>
            </div>
            <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
              {form.genre} · {visibleGgaiSlots.filter((s) => sanitizeExternalHttpUrl(ggaiLinks[s.key])).length}/{visibleGgaiSlots.length} link GGAI · {form.tags.slice(0, 3).join(' · ') || 'Chưa gắn tag'}
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-md space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="text-[var(--tbgm-primary)]">
              Độ chín của bánh: {bakingCompleteness.stage}
            </span>
            <span className="font-mono-num">{bakingCompleteness.score}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-rose-100 dark:bg-rose-950/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 transition-all duration-300"
              style={{ width: `${bakingCompleteness.score}%` }}
            />
          </div>
          {bakingCompleteness.missing.length > 0 && (
            <div className="text-[10px] text-[var(--tbgm-muted)] truncate">
              Gợi ý bổ sung: {bakingCompleteness.missing.slice(0, 3).join(', ')}
            </div>
          )}
        </div>
      </div>

      {/* 3 PRIMARY TABS: CHAR LẺ vs CHAR NP / AUDIO vs OPEN WORLD */}
      <div
        role="tablist"
        aria-label="Chọn loại hồ sơ nhân vật"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'single' && !isNpAudioChar}
          onClick={() => handleSwitchMainTab('single')}
          className={`p-3.5 sm:p-4 rounded-3xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeMode === 'single' && !isNpAudioChar
              ? 'border-[var(--tbgm-primary)] bg-[var(--tbgm-primary)] text-white shadow-md'
              : 'bakery-card border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)]'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              activeMode === 'single' && !isNpAudioChar
                ? 'bg-white/20 text-white'
                : 'bg-rose-100/80 dark:bg-rose-950/60 text-[var(--tbgm-primary)]'
            }`}
          >
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm sm:text-base leading-tight">
              CHAR LẺ
            </div>
          </div>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'single' && isNpAudioChar}
          onClick={() => handleSwitchMainTab('np_audio')}
          className={`p-3.5 sm:p-4 rounded-3xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeMode === 'single' && isNpAudioChar
              ? 'border-[var(--tbgm-primary)] bg-[var(--tbgm-primary)] text-white shadow-md'
              : 'bakery-card border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)]'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              activeMode === 'single' && isNpAudioChar
                ? 'bg-white/20 text-white'
                : 'bg-rose-100/80 dark:bg-rose-950/60 text-[var(--tbgm-primary)]'
            }`}
          >
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm sm:text-base leading-tight">
              CHAR LẺ: NP
            </div>
          </div>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'open_world'}
          onClick={() => handleSwitchMainTab('open_world')}
          className={`p-3.5 sm:p-4 rounded-3xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
            activeMode === 'open_world'
              ? 'border-[var(--tbgm-primary)] bg-[var(--tbgm-primary)] text-white shadow-md'
              : 'bakery-card border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)]'
          }`}
        >
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              activeMode === 'open_world'
                ? 'bg-white/20 text-white'
                : 'bg-rose-100/80 dark:bg-rose-950/60 text-[var(--tbgm-primary)]'
            }`}
          >
            <Globe2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm sm:text-base leading-tight">
              OPEN WORLD
            </div>
          </div>
        </button>
      </div>

      {/* Pending Draft Recovery Banner */}
      {pendingDraft && (
        <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>
            🧁 Bạn có một bản nháp chưa hoàn tất ({pendingDraft.name || 'Chưa đặt tên'} ·{' '}
            {pendingDraft.charMode === 'open_world'
              ? 'Open World'
              : isNpOrAudioCharacter(pendingDraft)
                ? 'Char lẻ / Char NP / Audio'
                : 'Char lẻ'}
            ). Khôi phục không?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setForm(pendingDraft);
                setActiveSection(
                  pendingDraft.charMode === 'open_world'
                    ? 'ow-overview'
                    : isNpOrAudioCharacter(pendingDraft)
                      ? 'ow-mechanics'
                      : 'basic'
                );
                setPendingDraft(null);
                pushToast('Đã khôi phục bản nháp!', 'success');
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
            >
              Khôi phục bản nháp
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingDraft(null);
                void dbService.saveEditorDraft(null);
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-amber-400 cursor-pointer"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      )}

      {/* Full Genre & Tags Quick Selector (replaces removed Công thức nhanh) */}
      <div className="bakery-card rounded-3xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tags className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
            <span className="font-display font-bold text-sm">
              Chọn nhanh Tags & Full Thể Loại
            </span>
            <span className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)]">
              ({form.tags.length} đã chọn)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {form.tags.length > 0 && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, tags: [] }))}
                className="h-7 px-2.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] text-[var(--tbgm-muted)] hover:text-rose-600 hover:border-rose-300 cursor-pointer"
              >
                Bỏ chọn hết
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTagDeleteMode((v) => !v);
                if (!tagsExpanded) setTagsExpanded(true);
              }}
              className={`h-7 px-2.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                tagDeleteMode
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'border-[var(--tbgm-border)] text-rose-600 dark:text-rose-300 hover:border-rose-400'
              }`}
              title="Bật chế độ xóa vĩnh viễn tag không cần thiết khỏi danh sách gợi ý"
            >
              <Trash2 className="w-3 h-3" />
              <span>{tagDeleteMode ? 'Xong' : 'Xóa tag'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTagsExpanded((v) => !v)}
              className="h-7 px-2.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
            >
              {tagsExpanded ? (
                <>
                  <span>Thu gọn</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Mở full ({tags.length})</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Selected Tags Preview Strip */}
        {form.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {form.tags.map((tName) => (
              <button
                key={tName}
                type="button"
                onClick={() => toggleTagSelection(tName)}
                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[var(--tbgm-primary)] text-white inline-flex items-center gap-1 cursor-pointer hover:opacity-90"
                title="Bấm để bỏ tag này"
              >
                <span>{tName}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>
        )}

        {tagsExpanded && (
          <div className="space-y-2.5 pt-2 border-t border-[var(--tbgm-border)]">
            {tagDeleteMode && (
              <div className="px-3 py-2 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-200 flex items-center justify-between gap-2">
                <span>
                  Chế độ xóa vĩnh viễn: bấm trực tiếp vào tag không cần thiết bên dưới để xóa hẳn khỏi danh sách gợi ý.
                </span>
                <button
                  type="button"
                  onClick={() => setTagDeleteMode(false)}
                  className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Xong
                </button>
              </div>
            )}

            {/* Filter Tabs + Quick Search + Custom Tag Add */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center p-0.5 rounded-xl border border-[var(--tbgm-border)] bg-black/[0.02] dark:bg-white/[0.03]">
                {[
                  { id: 'all', label: `Tất cả (${tags.length})` },
                  { id: 'genre', label: `Thể loại (${tags.filter((t) => t.isGenre).length})` },
                  { id: 'style', label: `Phong cách (${tags.filter((t) => !t.isGenre).length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTagFilterMode(f.id as typeof tagFilterMode)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      tagFilterMode === f.id
                        ? 'bg-[var(--tbgm-primary)] text-white'
                        : 'text-[var(--tbgm-muted)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 min-w-[140px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                <input
                  type="text"
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  placeholder="Tìm nhanh thể loại / tag..."
                  className="w-full h-8 pl-8 pr-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs focus:outline-none focus:border-[var(--tbgm-primary)]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomTag();
                    }
                  }}
                  placeholder="+ Tag tự nhập..."
                  className="w-32 sm:w-40 h-8 px-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs focus:outline-none focus:border-[var(--tbgm-primary)]"
                />
                <button
                  type="button"
                  onClick={addCustomTag}
                  className="h-8 px-3 rounded-xl text-[11px] font-bold bakery-btn-primary cursor-pointer shrink-0"
                >
                  Thêm
                </button>
              </div>
            </div>

            {/* Full Tags Grid */}
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
              {filteredQuickTags.length === 0 ? (
                <span className="text-xs text-[var(--tbgm-muted)] py-1">
                  Không tìm thấy tag khớp “{tagSearch}” — bạn có thể thêm ở ô “+ Tag tự nhập” bên trên!
                </span>
              ) : (
                filteredQuickTags.map((t) => {
                  const active = form.tags.includes(t.name);
                  if (tagDeleteMode) {
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handlePermanentDeleteTag(t.id, t.name)}
                        className="px-2.5 py-1 rounded-xl text-xs font-semibold border border-rose-400/80 dark:border-rose-700 bg-rose-50/90 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 hover:bg-rose-600 hover:text-white hover:border-rose-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        title={`Xóa vĩnh viễn tag "${t.name}"`}
                      >
                        <span>{t.name}</span>
                        <X className="w-3 h-3 shrink-0" />
                      </button>
                    );
                  }
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTagSelection(t.name)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                          : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 hover:border-[var(--tbgm-primary)]'
                      }`}
                    >
                      {t.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {validationError && (
        <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-300 text-sm font-bold text-red-700 dark:text-red-200">
          🧁 {validationError}
        </div>
      )}

      {/* Compact Card for NP / Audio Characters (since Sections 1-6 are permanently hidden) */}
      {activeMode === 'single' && isNpAudioChar && (
        <div className="bakery-card rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-base sm:text-lg flex items-center gap-2">
                <span>💐🎧</span>
                <span>Thẻ Bánh Char lẻ / Char NP / Audio (Đã Ẩn Hoàn Toàn Mục 1–6 · Đánh Số Lại Mục 1–4)</span>
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                Điền nhanh Tên thẻ bánh, Ảnh bìa &amp; Link GGAI tại đây — bên dưới chỉ hiển thị 4 mục chính (1. Cơ chế &amp; Trạng thái RPG · 2. Linh Hồn &amp; Prompt · 3. Tin nhắn mở đầu · 4. Quy tắc, Tag &amp; Ghi chú).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Avatar upload & drag reposition */}
            <div className="lg:col-span-4 p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/40 dark:bg-rose-950/20 flex items-center gap-3.5">
              <div
                onPointerDown={handleAvatarPointerDown}
                onPointerMove={handleAvatarPointerMove}
                onPointerUp={handleAvatarPointerUp}
                className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-rose-200 dark:border-rose-800 bg-white dark:bg-black/30 shrink-0 flex items-center justify-center relative cursor-grab active:cursor-grabbing select-none group"
                title="Kéo trực tiếp trên ảnh để căn chỉnh"
              >
                {form.avatar ? (
                  <img
                    src={form.avatar}
                    alt="Ảnh đại diện NP/Audio"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: form.avatarPosition || 'center top' }}
                    className={`w-full h-full object-${form.avatarFit || 'cover'} pointer-events-none`}
                  />
                ) : (
                  <span className="text-3xl">{form.emoji || '💐'}</span>
                )}
              </div>
              <div className="space-y-2 min-w-0 flex-1">
                <div className="text-xs font-bold">Ảnh bìa Char lẻ / Char NP / Audio</div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="h-8 px-3 rounded-full text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{form.avatar ? 'Đổi ảnh' : 'Tải ảnh'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarFile}
                      className="hidden"
                    />
                  </label>
                  {form.avatar && (
                    <button
                      type="button"
                      onClick={() => setRepositionModalOpen(true)}
                      className="h-8 px-2.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 cursor-pointer"
                    >
                      🎯 Căn ảnh
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Name + Genre/Visibility + Short description */}
            <div className="lg:col-span-8 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <FieldInput
                    label="Tên Char lẻ / Char NP / Audio"
                    required
                    value={form.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    placeholder="Nhập tên thẻ bánh Char lẻ / NP / Audio..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Trạng thái &amp; Hiển thị</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as Character['status'] })
                      }
                      className="h-10 px-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
                    >
                      <option value="Hoàn chỉnh">Hoàn chỉnh</option>
                      <option value="Bản nháp">Bản nháp</option>
                    </select>
                    <select
                      value={form.visibility}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          visibility: e.target.value as Character['visibility'],
                        })
                      }
                      className="h-10 px-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
                    >
                      <option value="public">Công khai</option>
                      <option value="private">Riêng tư</option>
                    </select>
                  </div>
                </div>
              </div>

              <AutoTextarea
                label="Mô tả ngắn hiển thị trên thẻ bánh (tùy chọn)"
                value={form.description}
                onChange={(v) => setForm({ ...form, description: v })}
                placeholder="Giới thiệu ngắn gọn về kịch bản Char lẻ / NP / Audio..."
                rows={2}
              />
            </div>
          </div>

          {/* GGAI Roleplay Links */}
          {renderGgaiLinksSection(true)}
        </div>
      )}

      {/* Main Split: Sub-Section Sidebar + Active Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav className="lg:col-span-3 bakery-card rounded-3xl p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-20">
          {currentSections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id)}
              className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-left whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === sec.id
                  ? 'bg-[var(--tbgm-primary)] text-white'
                  : 'text-[var(--tbgm-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </nav>

        {/* Active Form Content */}
        <div className="lg:col-span-9 bakery-card rounded-3xl p-5 sm:p-6 space-y-5">
          {/* ================================================================ */}
          {/* TAB 1 (CHAR LẺ) — SECTIONS 1-6 (HIDDEN WHEN NP / AUDIO)          */}
          {/* ================================================================ */}
          {activeMode === 'single' && !isNpAudioChar && activeSection === 'basic' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-xl">
                  Char lẻ — Thông Tin Cơ Bản
                </h2>
                <span className="text-xs font-bold text-[var(--tbgm-primary)]">
                  🧁 Chế độ Char lẻ
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FieldInput
                  label="Tên nhân vật"
                  required
                  value={form.name}
                  onChange={(v) => setForm({ ...form, name: v })}
                  placeholder="VD: Aria Rosette"
                />
                <FieldInput
                  label="Slogan nhân vật"
                  value={form.slogan}
                  onChange={(v) => setForm({ ...form, slogan: v })}
                />
                <div>
                  <label className="block text-xs font-bold mb-1">Thể loại chính</label>
                  <select
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                    className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm"
                  >
                    {tags
                      .filter((t) => t.isGenre)
                      .map((g) => (
                        <option key={g.id} value={g.name}>
                          {g.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Trạng thái & Quyền riêng tư</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as Character['status'] })
                      }
                      className="h-10 px-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
                    >
                      <option value="Hoàn chỉnh">Hoàn chỉnh</option>
                      <option value="Bản nháp">Bản nháp</option>
                    </select>
                    <select
                      value={form.visibility}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          visibility: e.target.value as Character['visibility'],
                        })
                      }
                      className="h-10 px-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
                    >
                      <option value="public">Công khai</option>
                      <option value="private">Riêng tư</option>
                    </select>
                  </div>
                </div>
              </div>

              <AutoTextarea
                label="Góc tổng hợp thông tin cơ bản"
                value={form.notes}
                onChange={(v) => setForm({ ...form, notes: v })}
                placeholder="Nhập toàn bộ thông tin cơ bản chi tiết của nhân vật vào khung này..."
                rows={6}
              />

              {/* Sweetness rating */}
              <div>
                <label className="block text-xs font-bold mb-1.5">Độ ngọt (1–5 sao)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm({ ...form, sweetness: n })}
                      className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                        form.sweetness >= n
                          ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 text-amber-700 dark:text-amber-200'
                          : 'border-[var(--tbgm-border)]'
                      }`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          form.sweetness >= n ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                      <span>{n}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pastry Category & Sub-types */}
              <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 p-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold">
                    Danh mục bánh ngọt &amp; Dòng bánh chi tiết
                  </label>
                  <select
                    value={form.pastryCategoryId || ''}
                    onChange={(e) => {
                      const nextCatId = e.target.value || undefined;
                      const nextCat = nextCatId
                        ? pastryCategories.find((c) => c.id === nextCatId)
                        : null;
                      setForm({
                        ...form,
                        pastryCategoryId: nextCatId,
                        pastrySubTypes: nextCat
                          ? (form.pastrySubTypes || []).filter((st) =>
                              nextCat.subTypes.includes(st)
                            )
                          : [],
                      });
                    }}
                    className="sm:w-72 h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-semibold"
                  >
                    <option value="">📦 Chưa phân loại danh mục bánh</option>
                    {pastryCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.emoji} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                {(() => {
                  const selectedCat = form.pastryCategoryId
                    ? pastryCategories.find((c) => c.id === form.pastryCategoryId) || null
                    : null;
                  if (!selectedCat || selectedCat.subTypes.length === 0) return null;
                  return (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--tbgm-border)]">
                      <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] mr-1">
                        Dòng bánh:
                      </span>
                      {selectedCat.subTypes.map((st) => {
                        const active = (form.pastrySubTypes || []).includes(st);
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setForm((prev) => {
                                const cur = prev.pastrySubTypes || [];
                                return {
                                  ...prev,
                                  pastrySubTypes: active
                                    ? cur.filter((x) => x !== st)
                                    : [...cur, st],
                                };
                              })
                            }
                            className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              active
                                ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                                : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput
                  label="Vai trò của người dùng (User Role)"
                  value={form.userRole}
                  onChange={(v) => setForm({ ...form, userRole: v })}
                  placeholder="VD: Vị khách quen / Cộng sự..."
                />
                <FieldInput
                  label="Đặc trưng hệ thống"
                  value={form.systemFeatures}
                  onChange={(v) => setForm({ ...form, systemFeatures: v })}
                  placeholder="VD: Bảng hảo cảm, Hội thoại chữa lành..."
                />
              </div>

              <AutoTextarea
                label="Mô tả ngắn hiển thị trên thẻ bánh"
                value={form.description}
                onChange={(v) => setForm({ ...form, description: v })}
                placeholder="Một đoạn mô tả dễ thương, ấn tượng về nhân vật..."
              />

              {/* Direct GGAI Roleplay Links */}
              {renderGgaiLinksSection(false)}
            </div>
          )}

          {activeMode === 'single' && !isNpAudioChar && activeSection === 'appearance' && (
            <div className="space-y-5">
              <h2 className="font-display font-bold text-xl">Char lẻ — Ngoại Hình & Ảnh Đại Diện</h2>

              <div className="p-5 rounded-3xl border border-[var(--tbgm-border)] bg-rose-50/50 dark:bg-rose-950/25 space-y-4">
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div
                    onPointerDown={handleAvatarPointerDown}
                    onPointerMove={handleAvatarPointerMove}
                    onPointerUp={handleAvatarPointerUp}
                    className="w-36 h-36 rounded-3xl overflow-hidden border-2 border-rose-200 dark:border-rose-800 bg-white dark:bg-black/30 shrink-0 flex items-center justify-center relative cursor-grab active:cursor-grabbing select-none group shadow-sm"
                    title="💡 Kéo trực tiếp trên ảnh để căn chỉnh vị trí"
                  >
                    {form.avatar ? (
                      <>
                        <img
                          src={form.avatar}
                          alt="Xem trước ảnh nhân vật"
                          referrerPolicy="no-referrer"
                          style={{ objectPosition: form.avatarPosition || 'center top' }}
                          className={`w-full h-full object-${form.avatarFit || 'cover'} pointer-events-none`}
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white tbgm-img-text-white text-[11px] font-bold p-1 text-center backdrop-blur-[1px]">
                          ✋ Kéo di chuyển ảnh
                        </div>
                      </>
                    ) : (
                      <span className="text-4xl">{form.emoji || '🧁'}</span>
                    )}
                  </div>
                  <div className="space-y-3 flex-1 w-full">
                    <div className="text-sm font-bold flex items-center justify-between">
                      <span>Ảnh đại diện nhân vật (JPG / PNG / WEBP)</span>
                      {form.avatar && (
                        <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] bg-white/80 dark:bg-black/40 px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)]">
                          Tọa độ: {form.avatarPosition || 'center top'}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer">
                        <ImagePlus className="w-4 h-4" />
                        <span>{form.avatar ? 'Thay ảnh khác' : 'Tải ảnh từ thiết bị'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleAvatarFile}
                          className="hidden"
                        />
                      </label>
                      {form.avatar && (
                        <>
                          <button
                            type="button"
                            onClick={() => setRepositionModalOpen(true)}
                            className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-secondary inline-flex items-center gap-1.5 cursor-pointer shadow-xs border border-[var(--tbgm-border)]"
                          >
                            <span>🎯 Căn Chỉnh & Di Chuyển Ảnh</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, avatar: '' })}
                            className="h-9 px-3.5 rounded-full text-xs font-bold border border-rose-300 text-rose-600 cursor-pointer"
                          >
                            Xóa ảnh
                          </button>
                        </>
                      )}
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <div className="text-xs font-semibold text-[var(--tbgm-muted)] flex items-center justify-between">
                        <span>Căn khung nhanh:</span>
                        <span className="text-[10px] text-[var(--tbgm-primary)]">✨ Kéo ảnh trực tiếp ở khung bên trái hoặc dùng nút dưới</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[
                          { label: 'Trên', val: 'center top' },
                          { label: 'Giữa', val: 'center' },
                          { label: 'Dưới', val: 'center bottom' },
                          { label: 'Trái', val: 'left center' },
                          { label: 'Phải', val: 'right center' },
                        ].map((item) => (
                          <button
                            key={item.val}
                            type="button"
                            onClick={() => setForm({ ...form, avatarPosition: item.val })}
                            className={`px-3 py-1 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                              form.avatarPosition === item.val
                                ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                                : 'bg-white/80 dark:bg-black/40 border-[var(--tbgm-border)] hover:bg-rose-100 dark:hover:bg-rose-950'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-2">
                      <div className="text-xs font-semibold text-[var(--tbgm-muted)]">Chế độ hiển thị ảnh:</div>
                      <div className="flex flex-wrap items-center gap-2">
                        {[
                          { label: 'Phủ đầy khung (Cover)', val: 'cover' },
                          { label: 'Trọn vẹn ảnh (Contain — Không bị cắt)', val: 'contain' },
                        ].map((fitItem) => (
                          <button
                            key={fitItem.val}
                            type="button"
                            onClick={() => setForm({ ...form, avatarFit: fitItem.val as 'cover' | 'contain' })}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                              (form.avatarFit || 'cover') === fitItem.val
                                ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                                : 'bg-white/80 dark:bg-black/40 border-[var(--tbgm-border)] hover:bg-rose-100 dark:hover:bg-rose-950'
                            }`}
                          >
                            {fitItem.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FieldInput label="Chiều cao" value={form.appearance.height} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, height: v } })} />
                <FieldInput label="Kiểu tóc" value={form.appearance.hairStyle} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, hairStyle: v } })} />
                <FieldInput label="Màu tóc" value={form.appearance.hairColor} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, hairColor: v } })} />
                <FieldInput label="Màu mắt" value={form.appearance.eyeColor} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, eyeColor: v } })} />
                <FieldInput label="Dáng người" value={form.appearance.bodyType} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, bodyType: v } })} />
                <FieldInput label="Mùi hương" value={form.appearance.scent} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, scent: v } })} />
                <FieldInput label="Phong cách" value={form.appearance.style} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, style: v } })} />
                <FieldInput label="Phụ kiện" value={form.appearance.accessories} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, accessories: v } })} />
                <FieldInput label="Dấu hiệu nhận dạng" value={form.appearance.identifyingMarks} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, identifyingMarks: v } })} />
              </div>

              <AutoTextarea label="Đặc điểm khuôn mặt" value={form.appearance.faceFeatures} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, faceFeatures: v } })} rows={2} />
              <AutoTextarea label="Trang phục thường ngày" value={form.appearance.dailyOutfit} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, dailyOutfit: v } })} rows={2} />
              <AutoTextarea label="Trang phục đặc biệt" value={form.appearance.specialOutfit} onChange={(v) => setForm({ ...form, appearance: { ...form.appearance, specialOutfit: v } })} rows={2} />
            </div>
          )}

          {activeMode === 'single' && !isNpAudioChar && activeSection === 'personality' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl">Char lẻ — Tính Cách Chi Tiết</h2>
              <AutoTextarea label="Tính cách tổng quát" value={form.personality.summary} onChange={(v) => setForm({ ...form, personality: { ...form.personality, summary: v } })} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Ưu điểm" value={form.personality.pros} onChange={(v) => setForm({ ...form, personality: { ...form.personality, pros: v } })} />
                <FieldInput label="Khuyết điểm" value={form.personality.cons} onChange={(v) => setForm({ ...form, personality: { ...form.personality, cons: v } })} />
                <FieldInput label="Sở thích" value={form.personality.likes} onChange={(v) => setForm({ ...form, personality: { ...form.personality, likes: v } })} />
                <FieldInput label="Điều ghét" value={form.personality.dislikes} onChange={(v) => setForm({ ...form, personality: { ...form.personality, dislikes: v } })} />
                <FieldInput label="Thói quen" value={form.personality.habits} onChange={(v) => setForm({ ...form, personality: { ...form.personality, habits: v } })} />
                <FieldInput label="Nỗi sợ" value={form.personality.fears} onChange={(v) => setForm({ ...form, personality: { ...form.personality, fears: v } })} />
                <FieldInput label="Điểm mạnh" value={form.personality.strengths} onChange={(v) => setForm({ ...form, personality: { ...form.personality, strengths: v } })} />
                <FieldInput label="Điểm yếu" value={form.personality.weaknesses} onChange={(v) => setForm({ ...form, personality: { ...form.personality, weaknesses: v } })} />
                <FieldInput label="Điều khiến nhân vật vui" value={form.personality.happyTriggers} onChange={(v) => setForm({ ...form, personality: { ...form.personality, happyTriggers: v } })} />
                <FieldInput label="Điều khiến nhân vật tức giận" value={form.personality.angryTriggers} onChange={(v) => setForm({ ...form, personality: { ...form.personality, angryTriggers: v } })} />
                <FieldInput label="Điều khiến nhân vật buồn" value={form.personality.sadTriggers} onChange={(v) => setForm({ ...form, personality: { ...form.personality, sadTriggers: v } })} />
                <FieldInput label="Điều khiến mất bình tĩnh" value={form.personality.loseControlTriggers} onChange={(v) => setForm({ ...form, personality: { ...form.personality, loseControlTriggers: v } })} />
                <FieldInput label="Cách thể hiện tình cảm" value={form.personality.affectionStyle} onChange={(v) => setForm({ ...form, personality: { ...form.personality, affectionStyle: v } })} />
                <FieldInput label="Đối xử với người lạ" value={form.personality.treatStrangers} onChange={(v) => setForm({ ...form, personality: { ...form.personality, treatStrangers: v } })} />
                <FieldInput label="Đối xử với bạn bè" value={form.personality.treatFriends} onChange={(v) => setForm({ ...form, personality: { ...form.personality, treatFriends: v } })} />
                <FieldInput label="Đối xử với người thân" value={form.personality.treatFamily} onChange={(v) => setForm({ ...form, personality: { ...form.personality, treatFamily: v } })} />
              </div>
              <AutoTextarea label="Cách nhân vật đối xử với người dùng" value={form.personality.treatUser} onChange={(v) => setForm({ ...form, personality: { ...form.personality, treatUser: v } })} rows={2} />
            </div>
          )}

          {activeMode === 'single' && !isNpAudioChar && activeSection === 'speech' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl">Char lẻ — Giọng Nói & Cách Giao Tiếp</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Cách nói chuyện" value={form.speechStyle.speakingWay} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, speakingWay: v } })} />
                <FieldInput label="Giọng điệu" value={form.speechStyle.tone} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, tone: v } })} />
                <FieldInput label="Đại từ xưng hô" value={form.speechStyle.pronouns} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, pronouns: v } })} />
                <FieldInput label="Từ ngữ thường dùng" value={form.speechStyle.commonWords} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, commonWords: v } })} />
                <FieldInput label="Câu cửa miệng" value={form.speechStyle.catchphrase} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, catchphrase: v } })} />
                <FieldInput label="Cách gọi người dùng" value={form.speechStyle.callUser} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, callUser: v } })} />
                <FieldInput label="Phản ứng khi vui" value={form.speechStyle.reactHappy} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, reactHappy: v } })} />
                <FieldInput label="Phản ứng khi buồn" value={form.speechStyle.reactSad} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, reactSad: v } })} />
                <FieldInput label="Phản ứng khi tức giận" value={form.speechStyle.reactAngry} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, reactAngry: v } })} />
                <FieldInput label="Phản ứng khi ngại" value={form.speechStyle.reactShy} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, reactShy: v } })} />
                <FieldInput label="Phản ứng khi bất ngờ" value={form.speechStyle.reactSurprised} onChange={(v) => setForm({ ...form, speechStyle: { ...form.speechStyle, reactSurprised: v } })} />
              </div>

              <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">Ví dụ hội thoại</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        speechStyle: {
                          ...form.speechStyle,
                          exampleDialogues: [
                            ...form.speechStyle.exampleDialogues,
                            { id: `ex-${Date.now()}`, userLine: '', characterLine: '' },
                          ],
                        },
                      })
                    }
                    className="px-3 py-1.5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm ví dụ
                  </button>
                </div>
                {form.speechStyle.exampleDialogues.map((ex, idx) => (
                  <div key={ex.id} className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Hội thoại #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            speechStyle: {
                              ...form.speechStyle,
                              exampleDialogues: form.speechStyle.exampleDialogues.filter((d) => d.id !== ex.id),
                            },
                          })
                        }
                        className="text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ex.userLine}
                      onChange={(e) => {
                        const list = form.speechStyle.exampleDialogues.map((d) =>
                          d.id === ex.id ? { ...d, userLine: e.target.value } : d
                        );
                        setForm({ ...form, speechStyle: { ...form.speechStyle, exampleDialogues: list } });
                      }}
                      placeholder="Người dùng: ..."
                      className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/25 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={ex.characterLine}
                      onChange={(e) => {
                        const list = form.speechStyle.exampleDialogues.map((d) =>
                          d.id === ex.id ? { ...d, characterLine: e.target.value } : d
                        );
                        setForm({ ...form, speechStyle: { ...form.speechStyle, exampleDialogues: list } });
                      }}
                      placeholder="Nhân vật: ..."
                      className="w-full p-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/25 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeMode === 'single' && !isNpAudioChar && activeSection === 'backstory' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl">Char lẻ — Câu Chuyện Phía Sau</h2>
              <AutoTextarea label="Quá khứ" value={form.backstory.past} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, past: v } })} rows={4} />
              <AutoTextarea label="Gia đình" value={form.backstory.family} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, family: v } })} rows={2} />
              <AutoTextarea label="Tuổi thơ" value={form.backstory.childhood} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, childhood: v } })} rows={2} />
              <AutoTextarea label="Những sự kiện quan trọng" value={form.backstory.keyEvents} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, keyEvents: v } })} rows={3} />
              <AutoTextarea label="Bí mật" value={form.backstory.secrets} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, secrets: v } })} rows={2} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FieldInput label="Động lực" value={form.backstory.motivation} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, motivation: v } })} />
                <FieldInput label="Mục tiêu" value={form.backstory.goals} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, goals: v } })} />
                <FieldInput label="Ước mơ" value={form.backstory.dreams} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, dreams: v } })} />
                <FieldInput label="Nỗi ám ảnh" value={form.backstory.obsessions} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, obsessions: v } })} />
              </div>
              <AutoTextarea label="Những điều nhân vật muốn đạt được" value={form.backstory.wantsToAchieve} onChange={(v) => setForm({ ...form, backstory: { ...form.backstory, wantsToAchieve: v } })} rows={2} />
            </div>
          )}

          {activeMode === 'single' && !isNpAudioChar && activeSection === 'relationships' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Char lẻ — Danh Sách Quan Hệ</h2>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      relationships: [
                        ...form.relationships,
                        {
                          id: `rel-${Date.now()}`,
                          name: '',
                          relation: 'Bạn thân',
                          closeness: 'Thân thiết',
                          description: '',
                          history: '',
                          notes: '',
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> + Thêm quan hệ
                </button>
              </div>
              {form.relationships.length === 0 ? (
                <p className="text-sm text-[var(--tbgm-muted)]">
                  Chưa có mối quan hệ nào. Nhấn “+ Thêm quan hệ” để xây dựng mạng lưới nhân vật nhé!
                </p>
              ) : (
                form.relationships.map((rel) => (
                  <div key={rel.id} className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <FieldInput
                        label="Tên nhân vật liên quan"
                        value={rel.name}
                        onChange={(v) =>
                          setForm({
                            ...form,
                            relationships: form.relationships.map((r) => (r.id === rel.id ? { ...r, name: v } : r)),
                          })
                        }
                      />
                      <FieldInput
                        label="Quan hệ"
                        value={rel.relation}
                        onChange={(v) =>
                          setForm({
                            ...form,
                            relationships: form.relationships.map((r) => (r.id === rel.id ? { ...r, relation: v } : r)),
                          })
                        }
                      />
                      <FieldInput
                        label="Mức độ thân thiết"
                        value={rel.closeness}
                        onChange={(v) =>
                          setForm({
                            ...form,
                            relationships: form.relationships.map((r) => (r.id === rel.id ? { ...r, closeness: v } : r)),
                          })
                        }
                      />
                    </div>
                    <AutoTextarea
                      label="Mô tả & Lịch sử quan hệ"
                      value={rel.description}
                      onChange={(v) =>
                        setForm({
                          ...form,
                          relationships: form.relationships.map((r) => (r.id === rel.id ? { ...r, description: v } : r)),
                        })
                      }
                      rows={2}
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            relationships: form.relationships.filter((r) => r.id !== rel.id),
                          })
                        }
                        className="text-xs font-bold text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Xóa quan hệ này
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* TAB 2 (OPEN WORLD) — DEDICATED SECTIONS                          */}
          {/* ================================================================ */}
          {activeMode === 'open_world' && activeSection === 'ow-overview' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-[var(--tbgm-primary)]" />
                  Open World — Tổng Quan & Ảnh Bìa
                </h2>
                <span className="text-xs font-bold text-[var(--tbgm-primary)]">
                  🌍 Chế độ Open World
                </span>
              </div>

              {/* Cover Art Uploader */}
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/50 dark:bg-rose-950/25 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-36 h-28 rounded-2xl overflow-hidden border-2 border-rose-200 dark:border-rose-800 bg-white dark:bg-black/30 shrink-0 flex items-center justify-center">
                  {form.avatar ? (
                    <img
                      src={form.avatar}
                      alt="Xem trước ảnh bìa Open World"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: form.avatarPosition || 'center' }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl">{form.emoji || '🌍'}</span>
                  )}
                </div>
                <div className="space-y-2.5 flex-1">
                  <div className="text-sm font-bold">Ảnh bìa Thế Giới Mở (JPG / PNG / WEBP)</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>{form.avatar ? 'Thay ảnh bìa' : 'Tải ảnh bìa lên'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAvatarFile}
                        className="hidden"
                      />
                    </label>
                    {form.avatar && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, avatar: '' })}
                        className="h-9 px-3.5 rounded-full text-xs font-bold border border-rose-300 text-rose-600 cursor-pointer"
                      >
                        Xóa ảnh
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[var(--tbgm-muted)]">Căn khung ảnh:</span>
                    {['center top', 'center', 'center bottom'].map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setForm({ ...form, avatarPosition: pos })}
                        className={`px-2.5 py-1 rounded-xl border cursor-pointer ${
                          form.avatarPosition === pos
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'border-[var(--tbgm-border)]'
                        }`}
                      >
                        {pos === 'center top' ? 'Trên' : pos === 'center' ? 'Giữa' : 'Dưới'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <FieldInput
                  label="Tên Open World / Tên Bot"
                  required
                  value={form.name}
                  onChange={(v) =>
                    setForm({
                      ...form,
                      name: v,
                      world: form.world || v,
                      worldBuilding: {
                        ...form.worldBuilding,
                        worldName: form.worldBuilding.worldName || v,
                      },
                    })
                  }
                  placeholder="VD: Học Viện Phép Thuật Aurelia"
                />

                <FieldInput
                  label="Slogan / Khẩu hiệu thế giới"
                  value={form.slogan}
                  onChange={(v) => setForm({ ...form, slogan: v })}
                  placeholder="VD: Nơi mọi lựa chọn viết nên định mệnh"
                />
                <FieldInput
                  label="Quy mô thế giới"
                  value={openWorldData.worldScale}
                  onChange={(v) => updateOpenWorld({ worldScale: v })}
                  placeholder="VD: Thành phố / Lục địa / Học viện / Đa vũ trụ"
                />
                <FieldInput
                  label="Điểm xuất phát của người chơi"
                  value={openWorldData.startingLocation}
                  onChange={(v) => updateOpenWorld({ startingLocation: v })}
                  placeholder="VD: Cổng thành phía Đông lúc hoàng hôn"
                />
                <div>
                  <label className="block text-xs font-bold mb-1">Thể loại chính</label>
                  <select
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                    className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm"
                  >
                    {tags
                      .filter((t) => t.isGenre)
                      .map((g) => (
                        <option key={g.id} value={g.name}>
                          {g.name}
                        </option>
                      ))}
                  </select>
                </div>
                <FieldInput
                  label="Vai trò người chơi (User Role)"
                  value={form.userRole}
                  onChange={(v) => setForm({ ...form, userRole: v })}
                  placeholder="VD: Nhà thám hiểm tự do / Tân học viên..."
                />
                <FieldInput
                  label="Đặc trưng hệ thống"
                  value={form.systemFeatures}
                  onChange={(v) => setForm({ ...form, systemFeatures: v })}
                  placeholder="VD: Bản đồ mở, Hảo cảm đa NPC, Nhiệm vụ..."
                />
                <div>
                  <label className="block text-xs font-bold mb-1">Trạng thái & Quyền riêng tư</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value as Character['status'] })
                      }
                      className="h-10 px-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
                    >
                      <option value="Hoàn chỉnh">Hoàn chỉnh</option>
                      <option value="Bản nháp">Bản nháp</option>
                    </select>
                    <select
                      value={form.visibility}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          visibility: e.target.value as Character['visibility'],
                        })
                      }
                      className="h-10 px-2 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-xs font-bold"
                    >
                      <option value="public">Công khai</option>
                      <option value="private">Riêng tư</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Sweetness rating */}
              <div>
                <label className="block text-xs font-bold mb-1.5">Độ hấp dẫn / Độ ngọt (1–5 sao)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm({ ...form, sweetness: n })}
                      className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                        form.sweetness >= n
                          ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 text-amber-700 dark:text-amber-200'
                          : 'border-[var(--tbgm-border)]'
                      }`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          form.sweetness >= n ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                      <span>{n}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pastry Category & Sub-types (Open World) */}
              <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 p-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold">
                    Danh mục bánh ngọt &amp; Dòng bánh chi tiết
                  </label>
                  <select
                    value={form.pastryCategoryId || ''}
                    onChange={(e) => {
                      const nextCatId = e.target.value || undefined;
                      const nextCat = nextCatId
                        ? pastryCategories.find((c) => c.id === nextCatId)
                        : null;
                      setForm({
                        ...form,
                        pastryCategoryId: nextCatId,
                        pastrySubTypes: nextCat
                          ? (form.pastrySubTypes || []).filter((st) =>
                              nextCat.subTypes.includes(st)
                            )
                          : [],
                      });
                    }}
                    className="sm:w-72 h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-semibold"
                  >
                    <option value="">📦 Chưa phân loại danh mục bánh</option>
                    {pastryCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.emoji} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                {(() => {
                  const selectedCat = form.pastryCategoryId
                    ? pastryCategories.find((c) => c.id === form.pastryCategoryId) || null
                    : null;
                  if (!selectedCat || selectedCat.subTypes.length === 0) return null;
                  return (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--tbgm-border)]">
                      <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] mr-1">
                        Dòng bánh:
                      </span>
                      {selectedCat.subTypes.map((st) => {
                        const active = (form.pastrySubTypes || []).includes(st);
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setForm((prev) => {
                                const cur = prev.pastrySubTypes || [];
                                return {
                                  ...prev,
                                  pastrySubTypes: active
                                    ? cur.filter((x) => x !== st)
                                    : [...cur, st],
                                };
                              })
                            }
                            className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              active
                                ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                                : 'border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <AutoTextarea
                label="Mô tả tổng quan hiển thị trên thẻ bánh"
                value={form.description}
                onChange={(v) => setForm({ ...form, description: v })}
                placeholder="Giới thiệu bối cảnh cuốn hút của thế giới mở này..."
              />

              {/* Direct GGAI Roleplay Links */}
              {renderGgaiLinksSection(false)}
            </div>
          )}

          {activeMode === 'open_world' && activeSection === 'ow-lore' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Compass className="w-5 h-5 text-[var(--tbgm-primary)]" />
                Open World — Bản Đồ & World Lore
              </h2>

              <div>
                <label className="block text-xs font-bold mb-1">
                  Liên kết nhanh với Thế Giới đã lưu (tùy chọn)
                </label>
                <select
                  value={form.worldId || ''}
                  onChange={(e) => {
                    const selected = worlds.find((w) => w.id === e.target.value);
                    setForm({
                      ...form,
                      worldId: e.target.value || undefined,
                      world: selected ? selected.name : form.world,
                      worldBuilding: selected
                        ? {
                            ...form.worldBuilding,
                            worldName: selected.name,
                            era: selected.era,
                            location: selected.locations,
                            magic: selected.magicSystem,
                            technology: selected.technology,
                            worldRules: selected.worldRules,
                            factions: selected.factions,
                            history: selected.lore,
                          }
                        : form.worldBuilding,
                    });
                  }}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm"
                >
                  <option value="">-- Tự thiết lập thế giới riêng bên dưới --</option>
                  {worlds.map((w) => (
                    <option key={w.id} value={w.id}>
                      🌍 {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                <FieldInput
                  label="Tên thế giới / Lục địa"
                  value={form.world}
                  onChange={(v) =>
                    setForm({ ...form, world: v, worldBuilding: { ...form.worldBuilding, worldName: v } })
                  }
                />
                <AutoTextarea
                  label="Góc tổng hợp World Lore"
                  value={form.worldBuilding.history}
                  onChange={(v) =>
                    setForm({
                      ...form,
                      worldBuilding: {
                        ...form.worldBuilding,
                        history: v,
                        worldRules: v,
                      },
                    })
                  }
                  placeholder="Nhập toàn bộ thông tin chi tiết, bản đồ, quy luật, lịch sử và truyền thuyết thế giới mở vào khung này..."
                  rows={8}
                />
              </div>
            </div>
          )}

          {activeMode === 'open_world' && activeSection === 'ow-npcs' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-xl flex items-center gap-2">
                    <Users className="w-5 h-5 text-[var(--tbgm-primary)]" />
                    Prompt Danh Sách & Hệ Thống NPC
                  </h2>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                    Dán trực tiếp toàn bộ prompt thông tin dàn NPC, phe phái, quy tắc sinh NPC hoặc bảng quan hệ của thế giới mở vào khung dưới đây.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const sample = `[HỆ THỐNG & DANH SÁCH NPC]
1. Tên NPC — Vai trò / Phe phái
   - Giới tính / Tuổi: ...
   - Ngoại hình: ...
   - Tính cách & Giọng nói: ...
   - Mối quan hệ với người chơi: ...

2. Tên NPC #2 — Vai trò / Phe phái
   - Giới tính / Tuổi: ...
   - Ngoại hình: ...
   - Tính cách & Giọng nói: ...
   - Bí mật / Động cơ: ...

[QUY TẮC VẬN HÀNH NPC]
- Mỗi NPC giữ đúng tính cách, mục tiêu riêng và có phản ứng thay đổi theo hành động của người chơi.`;
                      updateOpenWorld({
                        npcListPrompt: openWorldData.npcListPrompt?.trim()
                          ? `${openWorldData.npcListPrompt.trim()}\n\n${sample}`
                          : sample,
                      });
                    }}
                    className="h-8 px-3 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 hover:border-[var(--tbgm-primary)] cursor-pointer"
                  >
                    + Chèn mẫu gợi ý
                  </button>
                  {Boolean(openWorldData.npcListPrompt?.trim()) && (
                    <button
                      type="button"
                      onClick={() => updateOpenWorld({ npcListPrompt: '' })}
                      className="h-8 px-3 rounded-full text-[11px] font-bold border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      Xóa trắng
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[var(--tbgm-text)]">
                    Khung dán Prompt thông tin list hệ thống NPC
                  </label>
                  <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                    {(openWorldData.npcListPrompt || '').length.toLocaleString('vi-VN')} ký tự
                  </span>
                </div>
                <textarea
                  value={openWorldData.npcListPrompt || ''}
                  onChange={(e) => updateOpenWorld({ npcListPrompt: e.target.value })}
                  rows={12}
                  placeholder={`Dán toàn bộ prompt danh sách NPC & hệ thống NPC của bạn vào đây...\n\nVD:\n- Hệ thống nhân vật chủ chốt (tên, tuổi, ngoại hình, tính cách, phe phái, chỉ số hảo cảm...)\n- Danh sách thương nhân, đồng hành, phản diện, boss khu vực...\n- Quy tắc AI tự sinh NPC phụ & tương tác theo bối cảnh...`}
                  className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/35 text-sm leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)] resize-y min-h-[260px]"
                />
              </div>

              {/* Optional individual NPC cards (collapsible/secondary so existing cards still work) */}
              <div className="pt-4 border-t border-[var(--tbgm-border)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-bold text-sm">
                      Thẻ NPC riêng lẻ (tùy chọn · {openWorldData.npcs.length})
                    </div>
                    <p className="text-[11px] text-[var(--tbgm-muted)]">
                      Chỉ cần dùng nếu bạn muốn tách thêm vài thẻ NPC lẻ bên cạnh khung prompt phía trên.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addNpc}
                    className="h-8 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm thẻ NPC lẻ
                  </button>
                </div>

                {openWorldData.npcs.length > 0 && (
                  <div className="space-y-4">
                    {openWorldData.npcs.map((npc, idx) => (
                      <div
                        key={npc.id}
                        className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/60 dark:bg-black/20 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--tbgm-primary)]">
                            NPC #{idx + 1} {npc.name ? `— ${npc.name}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeNpc(npc.id)}
                            className="text-xs font-bold text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Xóa NPC
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <FieldInput
                            label="Tên NPC"
                            value={npc.name}
                            onChange={(v) => updateNpc(npc.id, { name: v })}
                            placeholder="VD: Kaelen"
                          />
                          <FieldInput
                            label="Vai trò / Nghề nghiệp"
                            value={npc.role}
                            onChange={(v) => updateNpc(npc.id, { role: v })}
                            placeholder="VD: Hội trưởng Mạo hiểm"
                          />
                          <FieldInput
                            label="Phe phái / Địa điểm"
                            value={npc.faction}
                            onChange={(v) => updateNpc(npc.id, { faction: v })}
                            placeholder="VD: Tháp Ánh Sáng"
                          />
                          <FieldInput
                            label="Giới tính & Tuổi"
                            value={npc.genderAge}
                            onChange={(v) => updateNpc(npc.id, { genderAge: v })}
                            placeholder="VD: Nam · 25 tuổi"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <AutoTextarea
                            label="Ngoại hình tóm tắt"
                            value={npc.appearance}
                            onChange={(v) => updateNpc(npc.id, { appearance: v })}
                            rows={2}
                          />
                          <AutoTextarea
                            label="Tính cách & Cách nói chuyện"
                            value={npc.personality}
                            onChange={(v) => updateNpc(npc.id, { personality: v })}
                            rows={2}
                          />
                        </div>

                        <FieldInput
                          label="Mối quan hệ ban đầu với Người chơi"
                          value={npc.relationToUser}
                          onChange={(v) => updateNpc(npc.id, { relationToUser: v })}
                          placeholder="VD: Người giao nhiệm vụ đầu tiên, hơi nghi ngờ nhưng sẵn sàng giúp đỡ..."
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'ow-mechanics' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-xl">
                    {activeMode === 'open_world'
                      ? 'Open World — Cơ Chế & Trạng Thái RPG'
                      : 'Char lẻ — Cơ Chế Dẫn Truyện, Chỉ Số & Nhiệm Vụ RPG'}
                  </h2>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                    Thiết lập cực kỳ chi tiết cả 3 mục Dẫn truyện, Chỉ số/Hảo cảm và Nhiệm vụ/Sự kiện cho{' '}
                    {activeMode === 'open_world' ? 'Thế Giới Mở' : 'Char lẻ'} để nhân vật sống động và có chiều sâu hơn.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyDetailedMechanicsTemplate('all')}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-primary)]/50 bg-rose-50/80 dark:bg-blue-100/80 text-[var(--tbgm-primary)] hover:bg-[var(--tbgm-primary)] hover:text-white transition-colors cursor-pointer"
                  >
                    📋 Điền mẫu chi tiết cả 3 mục
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateOpenWorld({
                        statusBarTemplate:
                          activeMode === 'open_world'
                            ? SAMPLE_STATUS_BAR
                            : SAMPLE_SINGLE_STATUS_BAR,
                      })
                    }
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] cursor-pointer"
                  >
                    ✨ Điền mẫu bảng trạng thái
                  </button>
                </div>
              </div>

              {/* Studio Tạo Thông Tin Chi Tiết Cho Cả 3 Mục (Char lẻ & Open World) */}
              <div className="p-4 sm:p-5 rounded-2xl border border-[var(--tbgm-primary)]/40 bg-white/85 dark:bg-black/30 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base flex items-center gap-2 text-[var(--tbgm-primary)]">
                      <Wand2 className="w-4 h-4" />
                      <span>
                        Tạo Thông Tin Chi Tiết Cho Cả 3 Mục ({activeMode === 'open_world' ? 'Open World' : 'Char lẻ'})
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--tbgm-muted)] mt-0.5 leading-relaxed">
                      Tự động phân tích toàn bộ hồ sơ{' '}
                      {activeMode === 'open_world'
                        ? 'World Lore, Dàn NPC & bối cảnh thế giới mở'
                        : 'ngoại hình, tính cách, giọng nói & quá khứ của nhân vật'}{' '}
                      để viết chi tiết cả 3 mục: Phong cách dẫn truyện, Cơ chế &amp; Chỉ số, Hệ thống Nhiệm vụ &amp; Sự kiện ngẫu nhiên.
                    </p>
                  </div>
                </div>

                {/* Preset Style Chips */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[var(--tbgm-text)]">
                    Định hướng phong cách hệ thống & dẫn truyện
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MECHANICS_STYLE_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setMechanicsStylePreset(preset)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          mechanicsStylePreset === preset
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/20 hover:border-[var(--tbgm-primary)]'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Idea / Special Mechanics Note */}
                <div>
                  <label className="block text-xs font-bold mb-1 text-[var(--tbgm-text)]">
                    Yêu cầu hoặc cơ chế riêng muốn lồng ghép thêm (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={mechanicsCustomIdea}
                    onChange={(e) => setMechanicsCustomIdea(e.target.value)}
                    placeholder={
                      activeMode === 'open_world'
                        ? 'VD: Có hệ thống đấu giá ngầm, thanh đo Độ Nổi Tiếng, sự kiện trăng máu mỗi 7 ngày...'
                        : 'VD: Có thanh đo Độ Ghen & Độ Tin Cậy, cơ chế tặng bánh ngọt mở khóa hồi ức tuổi thơ...'
                    }
                    className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-black/30 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>

                {mechanicsGenError && (
                  <div className="p-3 rounded-xl border border-rose-300 bg-rose-50/90 dark:bg-rose-950/50 text-xs font-semibold text-rose-700 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
                    <span>{mechanicsGenError}</span>
                    <button
                      type="button"
                      disabled={Boolean(generatingMechanicsTarget)}
                      onClick={() => void handleGenerateMechanicsDetails('all')}
                      className="px-3 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      Thử lại ngay
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[var(--tbgm-muted)]">
                    Bấm nút bên phải để AI tạo đồng bộ cả 3 mục, hoặc bấm nút tạo riêng ở từng mục bên dưới.
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleApplyDetailedMechanicsTemplate('all')}
                      className="h-9 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>📋 Điền khung mẫu 3 mục</span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(generatingMechanicsTarget)}
                      onClick={() => void handleGenerateMechanicsDetails('all')}
                      className="h-9 px-5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                    >
                      {generatingMechanicsTarget === 'all' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Đang thiết kế chi tiết cả 3 mục...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>✨ AI Tạo Chi Tiết Cả 3 Mục</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* MỤC 1: Phong cách dẫn truyện (Game Master / Narrator Style) */}
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-bold text-[var(--tbgm-text)]">
                    1. Phong cách dẫn truyện (Game Master / Narrator Style)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApplyDetailedMechanicsTemplate('narratorStyle')}
                      className="h-7 px-2.5 rounded-xl text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] cursor-pointer"
                    >
                      + Mẫu chi tiết
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(generatingMechanicsTarget)}
                      onClick={() => void handleGenerateMechanicsDetails('narratorStyle')}
                      className="h-7 px-3 rounded-xl text-[11px] font-bold border border-[var(--tbgm-primary)]/50 text-[var(--tbgm-primary)] bg-white/85 dark:bg-black/25 hover:bg-[var(--tbgm-primary)] hover:text-white inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {generatingMechanicsTarget === 'narratorStyle' ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Đang viết...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3 h-3" />
                          <span>
                            {openWorldData.narratorStyle?.trim()
                              ? 'AI nâng cấp chi tiết'
                              : 'AI tạo chi tiết mục này'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={openWorldData.narratorStyle}
                  onChange={(e) => updateOpenWorld({ narratorStyle: e.target.value })}
                  placeholder={
                    activeMode === 'open_world'
                      ? 'VD: Miêu tả giàu điện ảnh 5 giác quan, ngôi thứ hai (bạn), giữ nhịp linh hoạt giữa khám phá, hội thoại NPC và chiến đấu, hiệu ứng cánh bướm...'
                      : 'VD: Khắc họa sâu cử chỉ, ánh mắt, tâm lý trong ngoài đối lập (Show, Don’t Tell), giữ nhịp hội thoại cuốn hút, không nói thay người chơi...'
                  }
                  className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)] resize-y"
                />
              </div>

              {/* MỤC 2: Cơ chế hệ thống & Chỉ số (HP, MP, Tiền tệ, Hảo cảm, Khám phá...) */}
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-bold text-[var(--tbgm-text)]">
                    2. Cơ chế hệ thống &amp; Chỉ số (HP, MP, Tiền tệ, Hảo cảm, Khám phá...)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApplyDetailedMechanicsTemplate('mechanics')}
                      className="h-7 px-2.5 rounded-xl text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] cursor-pointer"
                    >
                      + Mẫu chi tiết
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(generatingMechanicsTarget)}
                      onClick={() => void handleGenerateMechanicsDetails('mechanics')}
                      className="h-7 px-3 rounded-xl text-[11px] font-bold border border-[var(--tbgm-primary)]/50 text-[var(--tbgm-primary)] bg-white/85 dark:bg-black/25 hover:bg-[var(--tbgm-primary)] hover:text-white inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {generatingMechanicsTarget === 'mechanics' ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Đang viết...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3 h-3" />
                          <span>
                            {openWorldData.mechanics?.trim()
                              ? 'AI nâng cấp chi tiết'
                              : 'AI tạo chi tiết mục này'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={openWorldData.mechanics}
                  onChange={(e) => updateOpenWorld({ mechanics: e.target.value })}
                  placeholder={
                    activeMode === 'open_world'
                      ? 'VD: Hệ thống chỉ số Sức mạnh/Trí tuệ/Mị lực, thang điểm hảo cảm NPC & Danh vọng phe phái từ -100 đến +100, túi đồ, tiền tệ & kiểm tra kỹ năng...'
                      : 'VD: Thang đo Hảo cảm & Độ tin cậy từ -100 đến +100 kèm đặc quyền mở khóa ở từng mốc, chỉ số tâm trạng/nhịp tim, quà tặng yêu thích & kỷ vật chung...'
                  }
                  className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)] resize-y"
                />
              </div>

              {/* MỤC 3: Hệ thống Nhiệm vụ & Sự kiện ngẫu nhiên */}
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs sm:text-sm font-bold text-[var(--tbgm-text)]">
                    3. Hệ thống Nhiệm vụ &amp; Sự kiện ngẫu nhiên
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApplyDetailedMechanicsTemplate('questSystem')}
                      className="h-7 px-2.5 rounded-xl text-[11px] font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] cursor-pointer"
                    >
                      + Mẫu chi tiết
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(generatingMechanicsTarget)}
                      onClick={() => void handleGenerateMechanicsDetails('questSystem')}
                      className="h-7 px-3 rounded-xl text-[11px] font-bold border border-[var(--tbgm-primary)]/50 text-[var(--tbgm-primary)] bg-white/85 dark:bg-black/25 hover:bg-[var(--tbgm-primary)] hover:text-white inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {generatingMechanicsTarget === 'questSystem' ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Đang viết...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3 h-3" />
                          <span>
                            {openWorldData.questSystem?.trim()
                              ? 'AI nâng cấp chi tiết'
                              : 'AI tạo chi tiết mục này'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={openWorldData.questSystem}
                  onChange={(e) => updateOpenWorld({ questSystem: e.target.value })}
                  placeholder={
                    activeMode === 'open_world'
                      ? 'VD: Tuyến nhiệm vụ chính đa kết cục, nhiệm vụ phụ tại bảng ủy thác, sự kiện thời tiết/lễ hội và chạm trán ngẫu nhiên trên đường...'
                      : 'VD: Các chương phát triển mối quan hệ, nhiệm vụ hẹn hò/đồng hành, sự kiện ngẫu nhiên tạo chemistry (trú mưa, đêm muộn, sinh nhật, thử thách)...'
                  }
                  className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)] resize-y"
                />
              </div>

              <AutoTextarea
                label="Mẫu Bảng Trạng Thái (Status Bar Template cuối mỗi tin nhắn)"
                value={openWorldData.statusBarTemplate}
                onChange={(v) => updateOpenWorld({ statusBarTemplate: v })}
                placeholder="Dán mẫu khung trạng thái hiển thị ở cuối mỗi lượt trả lời của bot..."
                rows={5}
              />
            </div>
          )}

          {/* ================================================================ */}
          {/* SHARED SECTIONS (SOUL / PROMPT, GREETINGS, RULES & TAGS)         */}
          {/* ================================================================ */}
          {activeSection === 'soul' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" />
                  {activeMode === 'open_world'
                    ? 'Linh Hồn & Prompt Open World'
                    : 'Linh Hồn Nhân Vật (Prompt)'}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewPromptOpen((v) => !v)}
                    className="px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Xem trước prompt
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(buildFullCharacterPrompt(form));
                      pushToast('Đã sao chép prompt! ♡', 'sparkle');
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Sao chép prompt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadJsonFile(`${slugifyFilename(form.name || 'prompt')}-prompt.json`, {
                        name: form.name,
                        charMode: activeMode,
                        prompt: buildFullCharacterPrompt(form),
                      });
                      pushToast('Đã xuất prompt! ♡', 'sparkle');
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Xuất prompt
                  </button>
                </div>
              </div>

              {previewPromptOpen && (
                <pre className="p-4 rounded-2xl bg-rose-50/90 dark:bg-black/35 border border-[var(--tbgm-border)] text-xs whitespace-pre-wrap font-mono-num max-h-72 overflow-y-auto">
                  {buildFullCharacterPrompt(form)}
                </pre>
              )}

              <AutoTextarea
                label={
                  activeMode === 'open_world'
                    ? 'System Prompt cho Game Master / Narrator (lưu đủ độ dài, không cắt bớt)'
                    : 'System Prompt (lưu đủ độ dài, không cắt bớt)'
                }
                value={form.soul.systemPrompt}
                onChange={(v) => setForm({ ...form, soul: { ...form.soul, systemPrompt: v } })}
                rows={5}
              />
              <AutoTextarea
                label={activeMode === 'open_world' ? 'World Definition' : 'Character Definition'}
                value={form.soul.characterDefinition}
                onChange={(v) => setForm({ ...form, soul: { ...form.soul, characterDefinition: v } })}
                rows={3}
              />
              {activeMode === 'single' && (
                <AutoTextarea
                  label="Personality Prompt"
                  value={form.soul.personalityPrompt}
                  onChange={(v) => setForm({ ...form, soul: { ...form.soul, personalityPrompt: v } })}
                  rows={3}
                />
              )}
              <AutoTextarea
                label={
                  activeMode === 'open_world'
                    ? 'Scenario (Bối cảnh mở đầu thế giới)'
                    : 'Scenario (Bối cảnh mở đầu)'
                }
                value={form.soul.scenario}
                onChange={(v) => setForm({ ...form, soul: { ...form.soul, scenario: v } })}
                rows={3}
              />
              <AutoTextarea
                label={
                  activeMode === 'open_world'
                    ? 'Example Narration / Mẫu dẫn truyện'
                    : 'Example Messages'
                }
                value={form.soul.exampleMessages}
                onChange={(v) => setForm({ ...form, soul: { ...form.soul, exampleMessages: v } })}
                rows={3}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AutoTextarea label="Behavioral Rules" value={form.soul.behavioralRules} onChange={(v) => setForm({ ...form, soul: { ...form.soul, behavioralRules: v } })} rows={2} />
                <AutoTextarea label="Speaking / Narration Rules" value={form.soul.speakingRules} onChange={(v) => setForm({ ...form, soul: { ...form.soul, speakingRules: v } })} rows={2} />
                <AutoTextarea label="Memory Rules" value={form.soul.memoryRules} onChange={(v) => setForm({ ...form, soul: { ...form.soul, memoryRules: v } })} rows={2} />
                <AutoTextarea label="World & Relationship Rules" value={form.soul.worldRules} onChange={(v) => setForm({ ...form, soul: { ...form.soul, worldRules: v } })} rows={2} />
              </div>
            </div>
          )}

          {activeSection === 'greetings' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-xl">
                  {activeMode === 'open_world'
                    ? 'Kịch Bản Mở Đầu Thế Giới (Opening Scene)'
                    : 'Tin Nhắn & Kịch Bản Mở Đầu (Opening Scene)'}
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      greetings: [
                        ...form.greetings,
                        {
                          id: `greet-${Date.now()}`,
                          name:
                            activeMode === 'open_world'
                              ? `Điểm khởi đầu #${form.greetings.length + 1}`
                              : `Lời chào #${form.greetings.length + 1}`,
                          content: '',
                          isDefault: form.greetings.length === 0,
                        },
                      ],
                    })
                  }
                  className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />{' '}
                  {activeMode === 'open_world' ? 'Thêm ô mở đầu trống' : 'Thêm ô lời chào trống'}
                </button>
              </div>

              {/* AI Opening Scene Story Generator Studio */}
              <div className="p-4 sm:p-5 rounded-2xl border border-[var(--tbgm-primary)]/40 bg-white/85 dark:bg-black/30 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-base flex items-center gap-2 text-[var(--tbgm-primary)]">
                      <Wand2 className="w-4 h-4" />
                      <span>
                        Tự Tạo Cốt Truyện Opening Scene Siêu Chi Tiết (
                        {activeMode === 'open_world' ? 'Open World' : 'Char lẻ'})
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--tbgm-muted)] mt-0.5 leading-relaxed">
                      {activeMode === 'open_world'
                        ? 'AI tự đọc toàn bộ World Lore, danh sách NPC, cơ chế & Status Bar của thế giới để dệt nên màn nhập cuộc điện ảnh kèm lựa chọn hành động cuốn hút.'
                        : 'AI tự đọc ngoại hình, tính cách, giọng nói, quá khứ & bối cảnh nhân vật để viết kịch bản mở đầu giàu cảm xúc, gợi mở tương tác ngay lập tức.'}
                    </p>
                  </div>
                </div>

                {/* Tone Chips */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[var(--tbgm-text)]">
                    Không khí & phong cách kể chuyện
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {OPENING_TONE_PRESETS.map((toneOption) => (
                      <button
                        key={toneOption}
                        type="button"
                        onClick={() => setOpeningTone(toneOption)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          openingTone === toneOption
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/20 hover:border-[var(--tbgm-primary)]'
                        }`}
                      >
                        {toneOption}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Route selector + Custom Hook */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                  <div className="sm:col-span-4 space-y-1.5">
                    <div className="text-xs font-bold text-[var(--tbgm-text)]">
                      Tuyến truyện ưu tiên
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {OPENING_ROUTE_OPTIONS.map((rt) => (
                        <button
                          key={rt}
                          type="button"
                          onClick={() => setOpeningRoute(rt)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            openingRoute === rt
                              ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                              : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/20 hover:border-[var(--tbgm-primary)]'
                          }`}
                        >
                          {rt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-bold mb-1 text-[var(--tbgm-text)]">
                      Ý tưởng / Tình huống muốn lồng ghép (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={openingCustomIdea}
                      onChange={(e) => setOpeningCustomIdea(e.target.value)}
                      placeholder={
                        activeMode === 'open_world'
                          ? 'VD: Đêm lễ hội đèn lồng bất ngờ mất điện, một NPC bí ẩn dúi vào tay bạn chiếc chìa khóa...'
                          : 'VD: Trời mưa lớn ngoài tiệm bánh, nhân vật đang đứng đợi bạn dưới mái hiên với chiếc ô đỏ...'
                      }
                      className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-black/30 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                    />
                  </div>
                </div>

                {openingGenError && (
                  <div className="p-3 rounded-xl border border-rose-300 bg-rose-50/90 dark:bg-rose-950/50 text-xs font-semibold text-rose-700 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
                    <span>{openingGenError}</span>
                    <button
                      type="button"
                      disabled={Boolean(generatingGreetingTarget) || openingRetryCountdown > 0}
                      onClick={() => void handleGenerateOpeningScene()}
                      className="px-3 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      {openingRetryCountdown > 0
                        ? `Đợi ${openingRetryCountdown}s...`
                        : 'Thử lại ngay'}
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-[var(--tbgm-muted)]">
                    Mẹo: Điền càng chi tiết hồ sơ nhân vật / World Lore & NPC, kịch bản mở đầu tạo ra càng sống động.
                  </span>
                  <button
                    type="button"
                    disabled={Boolean(generatingGreetingTarget)}
                    onClick={() => void handleGenerateOpeningScene()}
                    className="h-10 px-5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {generatingGreetingTarget === '__new__' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang dệt cốt truyện mở đầu...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Tự tạo Opening Scene mới</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {form.greetings.map((g) => (
                <div key={g.id} className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="text"
                      value={g.name}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          greetings: form.greetings.map((item) =>
                            item.id === g.id ? { ...item, name: e.target.value } : item
                          ),
                        })
                      }
                      className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/25 text-xs font-bold flex-1 min-w-[160px]"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={Boolean(generatingGreetingTarget)}
                        onClick={() => void handleGenerateOpeningScene(g.id)}
                        className="px-3 py-1 rounded-xl text-xs font-bold border border-[var(--tbgm-primary)]/50 text-[var(--tbgm-primary)] bg-white/80 dark:bg-black/25 hover:bg-[var(--tbgm-primary)] hover:text-white inline-flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                        title="Dùng AI viết mới hoặc nâng cấp chi tiết cho kịch bản mở đầu này"
                      >
                        {generatingGreetingTarget === g.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Đang viết...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>{g.content.trim() ? 'AI nâng cấp chi tiết' : 'AI tự viết ô này'}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            greetings: form.greetings.map((item) => ({
                              ...item,
                              isDefault: item.id === g.id,
                            })),
                          })
                        }
                        className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer ${
                          g.isDefault
                            ? 'bg-[var(--tbgm-primary)] text-white'
                            : 'border border-[var(--tbgm-border)]'
                        }`}
                      >
                        {g.isDefault ? 'Đang là mặc định' : 'Đặt mặc định'}
                      </button>
                      {form.greetings.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              greetings: form.greetings.filter((item) => item.id !== g.id),
                            })
                          }
                          className="p-1.5 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={8}
                    value={g.content}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        greetings: form.greetings.map((item) =>
                          item.id === g.id ? { ...item, content: e.target.value } : item
                        ),
                      })
                    }
                    placeholder={
                      activeMode === 'open_world'
                        ? 'Mô tả khung cảnh mở đầu, sự kiện đầu tiên và lựa chọn cho người chơi... hoặc bấm "AI tự viết ô này" phía trên!'
                        : 'Nhập đoạn mở đầu dài của nhân vật... hoặc bấm "AI tự viết ô này" phía trên!'
                    }
                    className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/25 text-sm leading-relaxed"
                  />
                </div>
              ))}
            </div>
          )}

          {activeSection === 'rules-tags' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl mb-3">
                  {activeMode === 'open_world'
                    ? 'Danh Sách Rule Open World'
                    : 'Danh Sách Rule (Sắp xếp & Tùy chỉnh)'}
                </h2>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newRuleText}
                    onChange={(e) => setNewRuleText(e.target.value)}
                    placeholder={
                      activeMode === 'open_world'
                        ? 'Thêm quy tắc dẫn truyện / quy tắc thế giới mở...'
                        : 'Thêm quy tắc hành vi mới cho nhân vật...'
                    }
                    className="flex-1 h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/25 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newRuleText.trim()) return;
                      setForm({ ...form, rules: [...form.rules, newRuleText.trim()] });
                      setNewRuleText('');
                    }}
                    className="h-10 px-4 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    + Thêm rule
                  </button>
                </div>
                <div className="space-y-2">
                  {form.rules.map((r, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 text-xs sm:text-sm"
                    >
                      <span className="flex-1">
                        {idx + 1}. {r}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => moveRule(idx, -1)} className="p-1 cursor-pointer" aria-label="Đẩy lên">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => moveRule(idx, 1)} className="p-1 cursor-pointer" aria-label="Đẩy xuống">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, rules: form.rules.filter((_, i) => i !== idx) })
                          }
                          className="p-1 text-rose-600 cursor-pointer"
                          aria-label="Xóa rule"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags Picker + Custom Tag */}
              <div className="pt-4 border-t border-[var(--tbgm-border)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-lg">Tags phân loại</h3>
                  <button
                    type="button"
                    onClick={() => setTagDeleteMode((v) => !v)}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                      tagDeleteMode
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'border-[var(--tbgm-border)] text-rose-600 dark:text-rose-300'
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{tagDeleteMode ? 'Xong' : 'Xóa tag'}</span>
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomTag();
                      }
                    }}
                    placeholder="Nhập tag mới tùy chỉnh rồi nhấn Thêm..."
                    className="flex-1 h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/25 text-sm"
                  />
                  <button
                    type="button"
                    onClick={addCustomTag}
                    className="h-10 px-4 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    + Thêm tag
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
                  {tags.map((t) => {
                    const active = form.tags.includes(t.name);
                    if (tagDeleteMode) {
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handlePermanentDeleteTag(t.id, t.name)}
                          className="px-3 py-1 rounded-xl text-xs font-semibold border border-rose-400/80 dark:border-rose-700 bg-rose-50/90 dark:bg-rose-950/50 text-rose-700 dark:text-rose-200 hover:bg-rose-600 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{t.name}</span>
                          <X className="w-3 h-3" />
                        </button>
                      );
                    }
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTagSelection(t.name)}
                        className={`px-3 py-1 rounded-xl text-xs font-semibold border cursor-pointer ${
                          active
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25'
                        }`}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AutoTextarea
                label="Ghi chú riêng (ý tưởng, plot, cần sửa...)"
                value={form.notes}
                onChange={(v) => setForm({ ...form, notes: v })}
                rows={4}
              />
            </div>
          )}
        </div>
      </div>

      {/* Interactive Avatar Reposition & Crop Modal */}
      {repositionModalOpen && form.avatar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bakery-card rounded-3xl p-6 w-full max-w-xl space-y-5 shadow-2xl border border-[var(--tbgm-border)] animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl flex items-center gap-2">
                <span>🎯</span> Trình Căn Chỉnh & Dịch Chuyển Ảnh Nhân Vật
              </h3>
              <button
                type="button"
                onClick={() => setRepositionModalOpen(false)}
                className="p-2 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950 text-[var(--tbgm-muted)] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-xs text-[var(--tbgm-muted)]">
                Kéo thanh trượt hoặc dùng các nút điều hướng bên dưới để dịch chuyển vị trí bức ảnh (object-position) sao cho nhân vật hiển thị hoàn hảo trong khung ảnh đại diện.
              </div>

              {/* Large Interactive Preview Frame with Free Drag */}
              <div className="flex justify-center">
                <div
                  onPointerDown={handleAvatarPointerDown}
                  onPointerMove={handleAvatarPointerMove}
                  onPointerUp={handleAvatarPointerUp}
                  className="w-56 h-56 rounded-3xl overflow-hidden border-4 border-rose-400 dark:border-rose-600 bg-black/60 shadow-xl relative select-none cursor-grab active:cursor-grabbing group"
                  title="💡 Kéo trực tiếp trên ảnh để dịch chuyển tự do"
                >
                  <img
                    src={form.avatar}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: form.avatarPosition || 'center top' }}
                    className={`w-full h-full object-${form.avatarFit || 'cover'} pointer-events-none`}
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white tbgm-img-text-white text-xs font-bold p-2 text-center backdrop-blur-[1px]">
                    ✋ Kéo tự do để căn chỉnh ảnh
                  </div>
                  <div className="absolute bottom-2 inset-x-2 bg-black/70 backdrop-blur-xs text-white tbgm-img-text-white text-xs font-bold text-center py-1 rounded-xl shadow-sm">
                    Tọa độ: {form.avatarPosition || 'center top'}
                  </div>
                </div>
              </div>

              {/* Quick Nudge Arrow Buttons */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const pos = parseAvatarPos(form.avatarPosition || 'center top');
                    setForm({ ...form, avatarPosition: `${pos.x}% ${Math.max(0, pos.y - 5)}%` });
                  }}
                  className="px-3 py-1.5 rounded-xl bakery-card text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer border border-[var(--tbgm-border)]"
                >
                  ⬆️ Lên
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pos = parseAvatarPos(form.avatarPosition || 'center top');
                    setForm({ ...form, avatarPosition: `${pos.x}% ${Math.min(100, pos.y + 5)}%` });
                  }}
                  className="px-3 py-1.5 rounded-xl bakery-card text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer border border-[var(--tbgm-border)]"
                >
                  ⬇️ Xuống
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pos = parseAvatarPos(form.avatarPosition || 'center top');
                    setForm({ ...form, avatarPosition: `${Math.max(0, pos.x - 5)}% ${pos.y}%` });
                  }}
                  className="px-3 py-1.5 rounded-xl bakery-card text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer border border-[var(--tbgm-border)]"
                >
                  ⬅️ Trái
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pos = parseAvatarPos(form.avatarPosition || 'center top');
                    setForm({ ...form, avatarPosition: `${Math.min(100, pos.x + 5)}% ${pos.y}%` });
                  }}
                  className="px-3 py-1.5 rounded-xl bakery-card text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer border border-[var(--tbgm-border)]"
                >
                  ➡️ Phải
                </button>
              </div>

              {/* Sliders for X and Y */}
              {(() => {
                const pos = parseAvatarPos(form.avatarPosition || 'center top');
                return (
                  <div className="space-y-3 bg-rose-50/50 dark:bg-rose-950/30 p-4 rounded-2xl border border-[var(--tbgm-border)]">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>Căn ngang (X): {pos.x}%</span>
                        <span>{pos.x < 33 ? 'Trái' : pos.x > 67 ? 'Phải' : 'Giữa'}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={pos.x}
                        onChange={(e) => {
                          const val = e.target.value;
                          const currentY = pos.y;
                          setForm({ ...form, avatarPosition: `${val}% ${currentY}%` });
                        }}
                        className="w-full accent-[var(--tbgm-primary)] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>Căn dọc (Y): {pos.y}%</span>
                        <span>{pos.y < 33 ? 'Trên (Đầu)' : pos.y > 67 ? 'Dưới (Chân)' : 'Giữa'}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={pos.y}
                        onChange={(e) => {
                          const val = e.target.value;
                          const currentX = pos.x;
                          setForm({ ...form, avatarPosition: `${currentX}% ${val}%` });
                        }}
                        className="w-full accent-[var(--tbgm-primary)] cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Quick Preset Buttons */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-[var(--tbgm-muted)]">Vị trí chuẩn nhanh:</div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { label: 'Trên (Đầu)', val: '50% 0%' },
                    { label: 'Trung tâm', val: '50% 30%' },
                    { label: 'Giữa', val: '50% 50%' },
                    { label: 'Dưới (Chân)', val: '50% 100%' },
                    { label: 'Bên Trái', val: '0% 30%' },
                    { label: 'Bên Phải', val: '100% 30%' },
                  ].map((p) => (
                    <button
                      key={p.val}
                      type="button"
                      onClick={() => setForm({ ...form, avatarPosition: p.val })}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        form.avatarPosition === p.val
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                          : 'bg-white dark:bg-black/40 border-[var(--tbgm-border)] hover:bg-rose-100 dark:hover:bg-rose-950'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setRepositionModalOpen(false)}
                  className="h-11 px-6 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer shadow-sm"
                >
                  Xác Nhận & Lưu Vị Trí
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CharacterCreationRevealModal
        isOpen={Boolean(revealModalState)}
        character={revealModalState?.char || null}
        isNewCharacter={revealModalState?.isNew ?? true}
        onClose={() => setRevealModalState(null)}
        onOpenDetail={(id) => {
          setRevealModalState(null);
          openCharacterDetail(id);
        }}
        onPushToast={pushToast}
      />
    </div>
  );
};
