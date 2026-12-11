import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  Flame,
  ImagePlus,
  Key,
  Loader2,
  Pause,
  PhoneCall,
  Play,
  Radio,
  RotateCcw,
  Search,
  Shuffle,
  Skull,
  Sparkles,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { getLocalDateKey, MYSTERY_CASES } from '../../data/entertainmentData';
import {
  getHorrorArcForChapter,
  getHorrorChapterTitle,
  getHorrorRiddle,
  HORROR_CHAPTER_ARCS,
  RIDDLES_PER_CHAPTER,
  TOTAL_HORROR_CHAPTERS,
} from '../../data/horror850ChaptersEngine';
import { HORROR_DETECTIVE_IDEAS } from '../../data/horrorIdeasData';
import { bakeryAudio, processAvatarUpload } from '../../utils/helpers';
import {
  BUILTIN_HORROR_WALLPAPERS,
  readHorrorWallpaperState,
  resolveActiveHorrorWallpaper,
  writeHorrorWallpaperState,
  type HorrorWallpaperItem,
  type HorrorWallpaperState,
} from '../../utils/horrorWallpaper';
import {
  recordHorrorBadgeProgress,
  type HorrorBadgeStats,
} from '../../utils/horrorBadgesVault';
import { HauntedMusicArchiveBar } from '../../components/HauntedMusicArchiveBar';
const HauntedCircusPanel = React.lazy(() =>
  import('../../components/HauntedCircusPanel').then((m) => ({ default: m.HauntedCircusPanel }))
);
const SpookyMysteryFeatures = React.lazy(() =>
  import('../dreamnight/SpookyMysteryFeatures').then((m) => ({ default: m.SpookyMysteryFeatures }))
);
const CreepyCuteFeatures = React.lazy(() =>
  import('../dreamnight/CreepyCuteFeatures').then((m) => ({ default: m.CreepyCuteFeatures }))
);
const HorrorMinigamesPanel = React.lazy(() =>
  import('./HorrorMinigamesPanel').then((m) => ({ default: m.HorrorMinigamesPanel }))
);
const HauntedStreetVaultBar = React.lazy(() =>
  import('../../components/HauntedStreetVaultBar').then((m) => ({
    default: m.HauntedStreetVaultBar,
  }))
);
const HorrorEffectsStudioPanel = React.lazy(() =>
  import('../../components/HorrorEffectsStudioPanel').then((m) => ({
    default: m.HorrorEffectsStudioPanel,
  }))
);
const ScarletKingdomView = React.lazy(() =>
  import('./ScarletKingdomView').then((m) => ({
    default: m.ScarletKingdomView,
  }))
);
const HorrorBadgeCabinetPanel = React.lazy(() =>
  import('../../components/HorrorBadgeCabinetPanel').then((m) => ({
    default: m.HorrorBadgeCabinetPanel,
  }))
);
const Haunted50HubPanel = React.lazy(() =>
  import('../../components/Haunted50HubPanel').then((m) => ({
    default: m.Haunted50HubPanel,
  }))
);

export interface HorrorDetectiveCornerViewProps {
  HeaderBar: React.ReactNode;
  locationId: string;
  solvedCases: string[];
  onMarkCaseSolved: (caseId: string) => void;
  onRewardHorror: (opts: {
    coins: number;
    exp: number;
    badge?: string;
    toastText: string;
  }) => { dreamTotal: number; candyTotal: number; starTotal: number };
}

interface PlayableHorrorCase {
  id: string;
  title: string;
  crimeScene?: string;
  clues: string[];
  question: string;
  options: string[];
  correctIndex: number;
  twistReveal?: string;
  accompliceConfession?: string;
}

interface CursedArtifact {
  id: string;
  name: string;
  icon: string;
  featureSource: string;
  lore: string;
}

const HORROR_DAILY_STATE_STORAGE_KEY = 'tbgm_horror_daily_riddle_state_v1';
const HORROR_VAULT_STORAGE_KEY = 'tbgm_horror_cursed_artifacts_v1';

function getTimeUntilMidnightText(nowMs: number): string {
  const now = new Date(nowMs);
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - nowMs) / 1000));
  const hh = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const ss = String(diffSec % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

const HorrorMidnightCountdown = React.memo(function HorrorMidnightCountdown() {
  const [text, setText] = useState<string>(() => getTimeUntilMidnightText(Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setText(getTimeUntilMidnightText(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return <>{text}</>;
});

const AutoRandomRiddleCountdown = React.memo(function AutoRandomRiddleCountdown({
  enabled,
  isChaptersMode,
  resetNonce,
  onTriggerRandom,
}: {
  enabled: boolean;
  isChaptersMode: boolean;
  resetNonce: number;
  onTriggerRandom: () => void;
}) {
  const [seconds, setSeconds] = useState<number>(10);
  const triggerRef = useRef(onTriggerRandom);
  triggerRef.current = onTriggerRandom;

  useEffect(() => {
    setSeconds(10);
  }, [resetNonce, enabled, isChaptersMode]);

  useEffect(() => {
    if (!enabled || !isChaptersMode) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setSeconds((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => triggerRef.current(), 0);
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [enabled, isChaptersMode]);

  return <>{enabled ? `${seconds}s` : 'Đang dừng'}</>;
});

const CURSED_ARTIFACTS: CursedArtifact[] = [
  {
    id: 'artifact-uv-blood-ring',
    name: 'Chiếc Nhẫn Dính Máu Huỳnh Quang',
    icon: '💍',
    featureSource: 'Đèn Pin Tia UV',
    lore: 'Chỉ phát sáng màu tím hồng dưới tia cực tím, mặt trong khắc mật mã 7394 của căn hầm cổ.',
  },
  {
    id: 'artifact-evp-tape',
    name: 'Băng Từ Âm Giới 66.6 MHz',
    icon: '📻',
    featureSource: 'Máy Thu Thanh Âm Giới',
    lore: 'Ghi lại giọng thì thầm đứt quãng của nhân chứng lúc 03:33 sáng từ một tần số không thuộc về nhân gian.',
  },
  {
    id: 'artifact-porcelain-tooth',
    name: 'Chiếc Răng Bạc Trong Bụng Búp Bê Sứ',
    icon: '🦷',
    featureSource: 'Bàn Giải Phẫu Búp Bê Sứ',
    lore: 'Được khâu chặt bên trong lớp bông đỏ của con búp bê sứ không mắt đặt ngay giữa bàn tiệc.',
  },
  {
    id: 'artifact-blood-mirror-shard',
    name: 'Mảnh Gương Cổ Phản Chiếu Ác Linh',
    icon: '🪞',
    featureSource: 'Gương Cổ Thực Tại Song Song',
    lore: 'Bất cứ ai soi vào mảnh gương này sau nửa đêm đều thấy một bóng người không mặt đứng sát sau gáy.',
  },
  {
    id: 'artifact-vhs-0333',
    name: 'Cuộn Băng VHS Tầng Hầm 03:33:13',
    icon: '📼',
    featureSource: 'Băng Ghi Hình VHS Tầng Hầm',
    lore: 'Khung hình thứ 13 luôn tự động dừng lại ở bóng đen cao lêu nghêu đứng ngay sau lưng nghi phạm.',
  },
  {
    id: 'artifact-belladonna-vial',
    name: 'Lọ Độc Dược Huyết Thanh Belladonna',
    icon: '🧪',
    featureSource: 'Phòng Thí Nghiệm Độc Dược',
    lore: 'Chỉ một giọt pha vào trà Bá Tước cũng đủ khiến nhịp tim ngừng đập giữa cơn mộng mị ngọt ngào.',
  },
  {
    id: 'artifact-doppelganger-mask',
    name: 'Mặt Nạ Sứ Nứt Đôi Của Kẻ Giả Mạo',
    icon: '🎭',
    featureSource: 'Đêm Tiệc Mặt Nạ Huyết Nguyệt',
    lore: 'Chiếc mặt nạ rơi ra từ Thực Thể Nhân Bản khi bị vạch trần không có bóng đổ dưới ánh nến.',
  },
  {
    id: 'artifact-room13-key',
    name: 'Chìa Khóa Đồng Gỉ Máu Phòng Số 13',
    icon: '🗝️',
    featureSource: 'Hành Lang Vô Tận Phòng Số 13',
    lore: 'Chìa khóa duy nhất mở được cánh cửa thoát khỏi vòng lặp thời gian của đêm án mạng.',
  },
];

const BUILTIN_HORROR_CASES: PlayableHorrorCase[] = [
  ...MYSTERY_CASES.map((c, idx) => ({
    id: c.id,
    title: c.title,
    crimeScene:
      idx === 0
        ? 'Đúng 00:00 nửa đêm, chiếc chuông bạc nơi hành lang Tiệm Bánh Giấc Mơ bỗng ngân lên một tiếng lạnh buốt dù không có gió. Khi ánh nến được thắp lên, chiếc bánh dâu huyết nguyệt đặt trong lồng kính khóa kín đã biến mất, chỉ để lại mùi hương hoa bỉ ngạn thoang thoảng.'
        : idx === 1
          ? 'Trên bàn gỗ sồi của Văn Phòng Trinh Thám Nhung Đỏ, một phong bì niêm phong bằng sáp đỏ tươi như máu vừa được ai đó luồn qua khe cửa. Bên trong là chiếc đồng hồ quả quýt đã ngừng đập và tờ mật mã viết bằng nét chữ run rẩy.'
          : 'Trong Thư Viện Cổ tầng áp mái, ngọn nến thứ nhất bỗng phụt tắt dù cửa sổ đóng chặt. Giữa bóng tối tím thẫm, tiếng hộp nhạc dây cót từ kệ sách số 4 tự động vang lên giai điệu ru ngủ rợn người.',
    clues: c.clues,
    question: c.question,
    options: c.options,
    correctIndex: c.correctIndex,
    twistReveal:
      'Khi các manh mối khớp lại với nhau dưới ánh nến chập chờn, toàn bộ dấu vết tại hiện trường đều vạch trần kẻ đã lặng lẽ dàn dựng màn kịch ngay trước mắt bạn.',
    accompliceConfession:
      '“Anh đã nhìn thấu tất cả mà vẫn chọn giữ im lặng vì em sao? Vậy thì bí mật đêm nay sẽ là sợi dây trói buộc hai ta mãi mãi...”',
  })),
  {
    id: 'horror-case-4',
    title: 'Kỳ Án Đặc Biệt: Bữa Tiệc Trà Của 4 Con Búp Bê Khâu Miệng',
    crimeScene:
      'Tại căn hầm bí mật dưới lò nướng bánh lúc 03:33 sáng, 4 con búp bê sứ kích thước bằng người thật được xếp ngồi quanh bàn tiệc trà đỏ thẫm. Con búp bê thứ 4 vẫn còn ấm nóng, trên ngón tay đeo chiếc nhẫn bạc của vị khách vừa mất tích 10 phút trước.',
    clues: [
      'Tách trà trước mặt vị trí số 3 không hề vơi đi, nhưng dưới đáy tách có cặn phấn Bướm Đêm Tử Thần.',
      'Chỉ duy nhất người ngồi ở ghế số 2 mang đôi găng tay nhung đen để che vết kim khâu rỉ máu trên đầu ngón tay.',
      'Trong gương cổ treo đối diện bàn tiệc, bóng của người ngồi ghế số 2 đang cầm kéo cắt chỉ dù ngoài đời tay họ đặt trên bàn.',
    ],
    question: 'Ai là Nghệ Nhân Rối Sứ đã biến vị khách mất tích thành búp bê sống?',
    options: [
      'Vị khách ngồi ghế số 1 — Kẻ run rẩy đánh rơi muỗng bạc',
      'Nghệ nhân ghế số 2 — Kẻ đeo găng tay nhung đen có bóng cầm kéo trong gương',
      'Quản gia đứng cạnh cửa hầm',
      'Con búp bê sứ ngồi ở đầu bàn',
    ],
    correctIndex: 1,
    twistReveal:
      'Chiếc gương cổ không bao giờ nói dối: đôi găng tay nhung đen ở ghế số 2 chính là để che giấu vết kim khâu búp bê, và hình phản chiếu cầm kéo trong gương đã tố cáo toàn bộ tội ác rợn người!',
    accompliceConfession:
      '“Suỵt... Đừng sợ, Chủ Tiệm yêu dấu. Nếu anh đốt bản cáo trạng này đi, em hứa sẽ không bao giờ biến anh thành búp bê sứ... vì anh là người duy nhất em muốn giữ hơi ấm.”',
  },
];

type StandaloneFeatureId =
  | 'all'
  | 'uv-flashlight'
  | 'evp-radio'
  | 'heartbeat-sanity'
  | 'doll-autopsy'
  | 'blood-mirror'
  | 'vhs-tape'
  | 'red-string'
  | 'black-candles'
  | 'polygraph-room'
  | 'invisible-diary'
  | 'midnight-phone'
  | 'poison-lab'
  | 'corridor-13'
  | 'masquerade-doppelganger'
  | 'ai-cold-case'
  | 'spiritual-vision'
  | 'cursed-vault'
  | 'haunted-circus'
  | 'dual-ending'
  | 'horror-effects'
  | 'horror-badges'
  | 'horror-minigames'
  | 'scarlet-kingdom'
  | 'midnight-mode'
  | 'cursed-mirror'
  | 'haunted-cases'
  | 'porcelain-dolls'
  | 'ghost-radio'
  | 'blood-diary'
  | 'forbidden-door'
  | 'shadow-theater'
  | 'haunted-50-hub';

const STANDALONE_FEATURE_CARDS: Array<{
  id: Exclude<StandaloneFeatureId, 'all'>;
  icon: string;
  title: string;
}> = [
  { id: 'haunted-50-hub', icon: '🏚️', title: '50 Tính Năng Mở Rộng Khu Ma Ám (Mới)' },
  { id: 'scarlet-kingdom', icon: '🩸', title: 'SCARLET KINGDOM — 120 Minigame Kinh Dị & Siêu Nhiên' },
  { id: 'horror-effects', icon: '✨', title: 'Kho 56 Hiệu Ứng Hoạt Ảnh Rùng Rợn Kinh Dị' },
  { id: 'horror-badges', icon: '🏅', title: 'Tủ Lưu Trữ Huy Hiệu Kinh Dị (24 Huy Hiệu)' },
  { id: 'horror-minigames', icon: '🎮', title: '12 Minigame Kinh Dị / Trinh Thám' },
  { id: 'midnight-mode', icon: '🕯️', title: 'Giờ Đóng Cửa 00:00 — Tiệm Bánh Nửa Đêm' },
  { id: 'cursed-mirror', icon: '🪞', title: 'Gương Cổ Bị Nguyền (Lau Sương Mù)' },
  { id: 'haunted-cases', icon: '🔎', title: 'Hồ Sơ Vụ Án Ma Ám (Tìm Manh Mối Hiện Trường)' },
  { id: 'porcelain-dolls', icon: '🪆', title: 'Tủ Búp Bê Sứ Tầng Hầm (Mở Khóa Chìa Cũ)' },
  { id: 'ghost-radio', icon: '📻', title: 'Đài Radio Tần Số Lạ (Vặn Sóng MHz)' },
  { id: 'blood-diary', icon: '📖', title: 'Cuốn Nhật Ký Rách Trang (Sưu Tầm 6 Trang)' },
  { id: 'forbidden-door', icon: '🚪', title: 'Cánh Cửa Không Bao Giờ Nên Mở' },
  { id: 'shadow-theater', icon: '🎭', title: 'Rạp Chiếu Bóng Ma Nhỏ (Múa Rối Bóng)' },
  { id: 'haunted-circus', icon: '🎪', title: 'Rạp Xiếc Quỷ Ám (Reset 00:00)' },
  { id: 'uv-flashlight', icon: '🔦', title: 'Đèn Pin Tia UV Soi Vết Máu Huỳnh Quang' },
  { id: 'evp-radio', icon: '📻', title: 'Máy Thu Thanh Tần Số Âm Giới' },
  { id: 'heartbeat-sanity', icon: '🫀', title: 'Đồng Hồ Nhịp Tim & Thanh Tỉnh Táo' },
  { id: 'doll-autopsy', icon: '🪡', title: 'Bàn Giải Phẫu Búp Bê Sứ & Bánh Tart Đỏ' },
  { id: 'blood-mirror', icon: '🪞', title: 'Gương Cổ Phản Chiếu Thực Tại Song Song' },
  { id: 'vhs-tape', icon: '📼', title: 'Băng Ghi Hình VHS Tầng Hầm 03:33 Sáng' },
  { id: 'red-string', icon: '🧵', title: 'Bảng Ghim Sợi Chỉ Đỏ Tội Ác' },
  { id: 'black-candles', icon: '🕯️', title: 'Nghi Thức Thắp 5 Ngọn Nến Đen Cầu Hồn' },
  { id: 'polygraph-room', icon: '⛓️', title: 'Phòng Thẩm Vấn Kính Một Chiều & Máy Đo Nói Dối' },
  { id: 'invisible-diary', icon: '📖', title: 'Nhật Ký Kẻ Sát Nhân & Hơ Lửa Mực Tàng Hình' },
  { id: 'midnight-phone', icon: '☎️', title: 'Cuộc Gọi Nửa Đêm & Giải Mã Tín Hiệu Morse' },
  { id: 'poison-lab', icon: '🧪', title: 'Phòng Thí Nghiệm Độc Dược & Huyết Thanh' },
  { id: 'corridor-13', icon: '🚪', title: 'Hành Lang Vô Tận & Căn Phòng Số 13' },
  { id: 'masquerade-doppelganger', icon: '🎭', title: 'Đêm Tiệc Mặt Nạ — Truy Tìm Kẻ Giả Mạo' },
  { id: 'ai-cold-case', icon: '🪦', title: 'AI Kiến Tạo Hồ Sơ Kỳ Án Kinh Dị' },
  { id: 'spiritual-vision', icon: '👁️', title: 'Hiệu Ứng Thị Giác Tâm Linh & Ánh Mắt Bóng Đêm' },
  { id: 'cursed-vault', icon: '🗝️', title: 'Tủ Trưng Bày Tang Vật Bị Nguyền Rủa' },
  { id: 'dual-ending', icon: '🩸', title: '850 Chương Câu Đố Kinh Dị (105 Câu/Chương) & Kết Cục Đa Nhánh' },
];

export const HorrorDetectiveCornerView: React.FC<HorrorDetectiveCornerViewProps> = ({
  HeaderBar,
  solvedCases,
  onMarkCaseSolved,
  onRewardHorror,
}) => {
  const { characters, entertainment, settings, updateSettings, pushToast } = useBakery();

  // Default to the flagship 850-chapter frame so opening Góc Kinh Dị is instant; user can still pick 'all' or any frame
  const [selectedFeatureFilter, setSelectedFeatureFilter] =
    useState<StandaloneFeatureId>('dual-ending');
  const [visitNonce] = useState<number>(() => Date.now());

  // ============================================================================
  // 🖼️ KHO ẢNH NỀN GÓC KINH DỊ RIÊNG BIỆT (KHÔNG DÙNG NỀN ĐÁNG YÊU NỮA)
  // ============================================================================
  const [showWallpaperGallery, setShowWallpaperGallery] = useState<boolean>(false);
  const [wallpaperState, setWallpaperState] = useState<HorrorWallpaperState>(() =>
    readHorrorWallpaperState()
  );
  const [isUploadingWallpaper, setIsUploadingWallpaper] = useState<boolean>(false);
  const wallpaperFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    writeHorrorWallpaperState(wallpaperState);
  }, [wallpaperState]);

  const vaultImages = useMemo(
    () =>
      (entertainment.customCharacterImages || []).map((img) => ({
        id: img.id,
        title: img.title,
        imageUrl: img.imageUrl,
        category: img.category,
      })),
    [entertainment.customCharacterImages]
  );

  const allWallpapers = useMemo<HorrorWallpaperItem[]>(
    () => [
      ...BUILTIN_HORROR_WALLPAPERS,
      ...wallpaperState.items,
      ...vaultImages.map((v) => ({
        id: `vault-${v.id}`,
        name: `📁 ${v.title}`,
        url: v.imageUrl,
      })),
    ],
    [wallpaperState.items, vaultImages]
  );

  const activeWallpaper = useMemo(
    () => resolveActiveHorrorWallpaper(wallpaperState, vaultImages),
    [wallpaperState, vaultImages]
  );

  const handleUploadHorrorWallpaper = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingWallpaper(true);
    try {
      const newlyAdded: HorrorWallpaperItem[] = [];
      for (let i = 0; i < Math.min(files.length, 4); i++) {
        const file = files[i];
        const webpDataUrl = await processAvatarUpload(file);
        const rawBaseName = file.name.replace(/\.[^/.]+$/, '').trim();
        const looksLikeHashId = /^[a-f0-9_-]{12,}$/i.test(rawBaseName);
        const cleanName = (!rawBaseName || looksLikeHashId)
          ? 'Ảnh nền kinh dị'
          : rawBaseName.slice(0, 32);
        newlyAdded.push({
          id: `custom-horror-bg-${Date.now()}-${i}`,
          name: `🖼️ ${cleanName}`,
          url: webpDataUrl,
          isCustom: true,
        });
      }
      if (newlyAdded.length > 0) {
        setWallpaperState((prev) => ({
          ...prev,
          items: [...newlyAdded, ...prev.items].slice(0, 12),
          activeId: newlyAdded[0].id,
        }));
        bakeryAudio.playSparkleMagicChime();
        pushToast(
          `🖼️ Đã tải lên và áp dụng ảnh nền riêng cho Góc Kinh Dị "${newlyAdded[0].name}"!`,
          'sparkle'
        );
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Không thể đọc tệp ảnh vừa chọn.';
      pushToast(msg, 'error');
    } finally {
      setIsUploadingWallpaper(false);
      if (e.target) e.target.value = '';
    }
  };

  // 🫀 ĐỒNG HỒ NHỊP TIM & THANH TỈNH TÁO (SANITY METER) + 👁️ THỊ GIÁC TÂM LINH
  const [sanity, setSanity] = useState<number>(92);
  const [bpm, setBpm] = useState<number>(78);
  const [horrorGlitchEnabled, setHorrorGlitchEnabled] = useState<boolean>(true);
  const [shadowWatcherMode, setShadowWatcherMode] = useState<'subtle' | 'intense'>('subtle');
  const [showBloodHandprint, setShowBloodHandprint] = useState<boolean>(false);

  // 🗝️ TỦ TRƯNG BÀY TANG VẬT BỊ NGUYỀN RỦA (PERSISTENT VAULT)
  const [unlockedArtifacts, setUnlockedArtifacts] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(HORROR_VAULT_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        HORROR_VAULT_STORAGE_KEY,
        JSON.stringify(unlockedArtifacts)
      );
    } catch {
      // Ignore
    }
  }, [unlockedArtifacts]);

  const triggerBadgeProgress = useCallback(
    (delta: Partial<HorrorBadgeStats>, floorValues?: Partial<HorrorBadgeStats>) => {
      const res = recordHorrorBadgeProgress(delta, floorValues);
      if (res.newlyUnlocked.length > 0) {
        const first = res.newlyUnlocked[0];
        pushToast(
          `🏅 Mở khóa Huy Hiệu Kinh Dị mới: ${first.emoji} ${first.title}!`,
          'sparkle'
        );
      }
    },
    [pushToast]
  );

  const handleMinigameReward = useCallback(
    (opts: { coins: number; exp: number; badge?: string; toastText: string }) => {
      const result = onRewardHorror(opts);
      triggerBadgeProgress({ minigamesWon: 1 });
      return result;
    },
    [onRewardHorror, triggerBadgeProgress]
  );

  const unlockCursedArtifact = (artifactId: string) => {
    if (unlockedArtifacts.includes(artifactId)) return;
    const found = CURSED_ARTIFACTS.find((a) => a.id === artifactId);
    const nextCount = unlockedArtifacts.length + 1;
    setUnlockedArtifacts((prev) => [...prev, artifactId]);
    triggerBadgeProgress({ ritualsCompletedCount: 1 }, { artifactsCount: nextCount });
    if (found) {
      onRewardHorror({
        coins: 360,
        exp: 32,
        badge: `${found.icon} ${found.name}`,
        toastText: `🗝️ Đã thu thập Tang Vật Bị Nguyền Rủa: ${found.name}!`,
      });
    }
  };

  const triggerHorrorShock = (sanityDrop: number, reason: string) => {
    setSanity((prev) => Math.max(8, prev - sanityDrop));
    setBpm((prev) => Math.min(176, prev + sanityDrop * 2));
    bakeryAudio.playChime(220);
    if (horrorGlitchEnabled) {
      setShowBloodHandprint(true);
      window.setTimeout(() => setShowBloodHandprint(false), 2200);
    }
    pushToast(`🩸 ${reason} (Tỉnh táo -${sanityDrop}%, Nhịp tim tăng vọt!)`, 'error');
  };

  const handleRestoreSanity = () => {
    setSanity(100);
    setBpm(74);
    setShowBloodHandprint(false);
    bakeryAudio.playSparkleMagicChime();
    pushToast(
      '🍵 Đã thưởng trà Bạc Hà Ánh Trăng — Nhịp tim ổn định, Tỉnh táo hồi phục 100%!',
      'sparkle'
    );
  };

  // ============================================================================
  // 🩸 HỆ THỐNG 850 CHƯƠNG × 105 CÂU ĐỐ RÙNG RỢN (89.250 CÂU ĐỐ)
  // + TỰ ĐỘNG RANDOM CÂU ĐỐ MỚI SAU 10 GIÂY + RESET CÂU ĐỐ LÚC 00:00 MỖI NGÀY
  // ============================================================================
  const [riddleSourceMode, setRiddleSourceMode] = useState<'850-chapters' | 'ai-special'>(
    '850-chapters'
  );
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [selectedRiddleNum, setSelectedRiddleNum] = useState<number>(1);
  const [chapterJumpInput, setChapterJumpInput] = useState<string>('1');
  const [activePickerSheet, setActivePickerSheet] = useState<'none' | 'chapters' | 'riddles'>(
    'none'
  );
  const [chapterPickerArcFilter, setChapterPickerArcFilter] = useState<number | 'all'>(1);
  const [chapterSearchQuery, setChapterSearchQuery] = useState<string>('');

  // Daily 00:00 Midnight Auto-Reset State
  const [dailyDateKey, setDailyDateKey] = useState<string>(() => {
    const todayKey = getLocalDateKey(new Date());
    try {
      const raw = window.localStorage.getItem(HORROR_DAILY_STATE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { dateKey?: string };
        if (parsed.dateKey === todayKey) return parsed.dateKey;
      }
    } catch {
      // Ignore
    }
    return todayKey;
  });

  const [dailySolvedCount, setDailySolvedCount] = useState<number>(() => {
    const todayKey = getLocalDateKey(new Date());
    try {
      const raw = window.localStorage.getItem(HORROR_DAILY_STATE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { dateKey?: string; solvedToday?: number };
        if (parsed.dateKey === todayKey && typeof parsed.solvedToday === 'number') {
          return parsed.solvedToday;
        }
      }
    } catch {
      // Ignore
    }
    return 0;
  });

  const [dailyResetSeedOffset, setDailyResetSeedOffset] = useState<number>(0);

  // 10-Second Auto-Random Riddle Spawner (countdown state isolated in AutoRandomRiddleCountdown)
  const [autoRandom10sEnabled, setAutoRandom10sEnabled] = useState<boolean>(true);
  const [randomResetNonce, setRandomResetNonce] = useState<number>(0);

  // AI & Special Cases List
  const [casesList, setCasesList] = useState<PlayableHorrorCase[]>(BUILTIN_HORROR_CASES);
  const [activeCaseIdx, setActiveCaseIdx] = useState<number>(0);
  const [caseFeedback, setCaseFeedback] = useState<string>('');
  const [solvedCurrentCase, setSolvedCurrentCase] = useState<boolean>(false);
  const [endingChoice, setEndingChoice] = useState<'none' | 'justice' | 'accomplice'>('none');

  const rollRandom850Riddle = useCallback(
    (showToastNotification = false) => {
      const nextChap = 1 + Math.floor(Math.random() * TOTAL_HORROR_CHAPTERS);
      const nextRiddle = 1 + Math.floor(Math.random() * RIDDLES_PER_CHAPTER);
      setRiddleSourceMode('850-chapters');
      setSelectedChapter(nextChap);
      setSelectedRiddleNum(nextRiddle);
      setChapterJumpInput(String(nextChap));
      setSolvedCurrentCase(false);
      setEndingChoice('none');
      setCaseFeedback('');
      setRandomResetNonce((n) => n + 1);
      if (showToastNotification) {
        pushToast(
          `🎲 Đã tạo câu đố random mới: Chương ${nextChap}/${TOTAL_HORROR_CHAPTERS} · Câu đố #${nextRiddle}/${RIDDLES_PER_CHAPTER}!`,
          'sparkle'
        );
      }
    },
    [pushToast]
  );

  // Persist daily dateKey & dailySolvedCount
  useEffect(() => {
    try {
      window.localStorage.setItem(
        HORROR_DAILY_STATE_STORAGE_KEY,
        JSON.stringify({
          dateKey: dailyDateKey,
          solvedToday: dailySolvedCount,
        })
      );
    } catch {
      // Ignore
    }
  }, [dailyDateKey, dailySolvedCount]);

  // Lightweight 15-second 00:00 Midnight Auto-Reset check (1s UI ticks stay isolated in leaf memos)
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const currentTodayKey = getLocalDateKey(new Date());
      if (currentTodayKey !== dailyDateKey) {
        setDailyDateKey(currentTodayKey);
        setDailySolvedCount(0);
        setDailyResetSeedOffset((s) => s + 1);
        const nextChap = 1 + Math.floor(Math.random() * TOTAL_HORROR_CHAPTERS);
        const nextRiddle = 1 + Math.floor(Math.random() * RIDDLES_PER_CHAPTER);
        setSelectedChapter(nextChap);
        setSelectedRiddleNum(nextRiddle);
        setChapterJumpInput(String(nextChap));
        setSolvedCurrentCase(false);
        setEndingChoice('none');
        setRandomResetNonce((n) => n + 1);
        setCaseFeedback(
          '🕛 Đã điểm 00:00! Hệ thống tự động reset toàn bộ kho câu đố kinh dị ngày mới!'
        );
      }
    }, 15000);

    return () => window.clearInterval(timer);
  }, [dailyDateKey]);

  const handleManualMidnightResetNow = () => {
    const todayKey = getLocalDateKey(new Date());
    setDailyDateKey(todayKey);
    setDailySolvedCount(0);
    setDailyResetSeedOffset((s) => s + 1);
    rollRandom850Riddle(false);
    bakeryAudio.playSparkleMagicChime();
    pushToast(
      '🕛 Đã reset bộ đếm ngày & làm mới hoàn toàn 850 Chương câu đố kinh dị!',
      'sparkle'
    );
  };

  // O(1) active chapter riddle computation
  const current850Riddle = useMemo(
    () =>
      getHorrorRiddle(
        selectedChapter,
        selectedRiddleNum,
        `${dailyDateKey}-r${dailyResetSeedOffset}`
      ),
    [selectedChapter, selectedRiddleNum, dailyDateKey, dailyResetSeedOffset]
  );

  const currentChapterArc = useMemo(
    () => getHorrorArcForChapter(selectedChapter),
    [selectedChapter]
  );

  const activePlayableCase: PlayableHorrorCase = useMemo(() => {
    if (riddleSourceMode === '850-chapters') {
      return {
        id: current850Riddle.id,
        title: `${current850Riddle.chapterTitle} — Câu Đố #${current850Riddle.riddleNumber}/${RIDDLES_PER_CHAPTER}`,
        crimeScene: current850Riddle.crimeScene,
        clues: current850Riddle.clues,
        question: current850Riddle.question,
        options: current850Riddle.options,
        correctIndex: current850Riddle.correctIndex,
        twistReveal: current850Riddle.twistReveal,
        accompliceConfession: current850Riddle.accompliceConfession,
      };
    }
    return casesList[activeCaseIdx % casesList.length] || casesList[0];
  }, [riddleSourceMode, current850Riddle, casesList, activeCaseIdx]);

  const [aiCaseTheme, setAiCaseTheme] = useState<string>(
    'Án mạng đêm Huyết Nguyệt tại Hầm Rượu Lâu Đài Kẹo Đen'
  );
  const [aiCaseCustomHint, setAiCaseCustomHint] = useState<string>('');
  const [isGeneratingAiCase, setIsGeneratingAiCase] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('tbgm_selected_horror_idea_prompt');
      if (!raw) return;
      window.localStorage.removeItem('tbgm_selected_horror_idea_prompt');
      const parsed = JSON.parse(raw) as {
        title?: string;
        prompt?: string;
        clueHook?: string;
      };
      if (parsed.title) {
        setAiCaseTheme(parsed.title);
      }
      if (parsed.prompt || parsed.clueHook) {
        setAiCaseCustomHint(
          [parsed.prompt, parsed.clueHook ? `Manh mối: ${parsed.clueHook}` : '']
            .filter(Boolean)
            .join(' — ')
        );
      }
    } catch {
      // Ignore
    }
  }, []);

  const handleSelectCaseAnswer = (optIdx: number) => {
    if (optIdx === activePlayableCase.correctIndex) {
      setSolvedCurrentCase(true);
      setEndingChoice('none');
      setDailySolvedCount((c) => c + 1);
      setRandomResetNonce((n) => n + 1);
      onMarkCaseSolved(activePlayableCase.id);
      triggerBadgeProgress(
        { totalSolvedCases: 1 },
        { totalSolvedCases: solvedCases.length + 1 }
      );
      const res = onRewardHorror({
        coins: 480,
        exp: 45,
        badge: '🕯️ Thám Tử Huyết Nguyệt 850 Chương',
        toastText: '🔍 Phá giải chính xác chân tướng câu đố kinh dị!',
      });
      setCaseFeedback(
        `🩸 CHÍNH XÁC! ${activePlayableCase.twistReveal || ''} (+${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star)`
      );
    } else {
      triggerHorrorShock(
        14,
        'Suy luận sai lầm! Một tiếng cười khẩy vang lên từ bóng tối sau lưng anh...'
      );
      setCaseFeedback(
        '🕯️ Chưa đúng... Hãy soi kỹ lại 3 manh mối đẫm máu tại hiện trường trước khi hung thủ kịp xóa dấu vết!'
      );
    }
  };

  const handleGenerateAiColdCase = async () => {
    if (isGeneratingAiCase) return;
    setIsGeneratingAiCase(true);
    try {
      const charSuspects = characters
        .slice(0, 4)
        .map((c) => `${c.name} (${c.roleTitle || c.occupation || c.genre || 'Nghi phạm bí ẩn'})`);

      const response = await fetch('/api/horror/ai-cold-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: aiCaseTheme,
          suspects: charSuspects,
          customHint: aiCaseCustomHint,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Không thể kết nối AI tạo hồ sơ vụ án.');
      }

      const newCase: PlayableHorrorCase = {
        id: `ai-cold-case-${Date.now()}`,
        title: String(data.title || 'Hồ Sơ Án Mạng Nửa Đêm'),
        crimeScene: String(data.crimeScene || ''),
        clues: Array.isArray(data.clues) ? data.clues : [],
        question: String(data.question || 'Ai là hung thủ thật sự?'),
        options: Array.isArray(data.options) ? data.options : [],
        correctIndex: Number(data.correctIndex) || 0,
        twistReveal: String(data.twistReveal || ''),
        accompliceConfession: String(data.accompliceConfession || ''),
      };

      setCasesList((prev) => {
        const next = [...prev, newCase];
        setActiveCaseIdx(next.length - 1);
        return next;
      });
      setRiddleSourceMode('ai-special');
      setSolvedCurrentCase(false);
      setEndingChoice('none');
      setCaseFeedback('');
      triggerBadgeProgress({ aiCasesGenerated: 1 });
      bakeryAudio.playSparkleMagicChime();
      pushToast('🪦 AI đã kiến tạo một Hồ Sơ Kỳ Án Kinh Dị mới toanh cho anh!', 'sparkle');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối AI tạo vụ án.';
      pushToast(msg, 'error');
    } finally {
      setIsGeneratingAiCase(false);
    }
  };

  // Individual Feature States
  const [uvEnabled, setUvEnabled] = useState<boolean>(true);
  const [uvPos, setUvPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [uvCodeInput, setUvCodeInput] = useState<string>('');
  const [uvSolved, setUvSolved] = useState<boolean>(false);

  const [dissectedParts, setDissectedParts] = useState<string[]>([]);

  const [bloodMirrorActive, setBloodMirrorActive] = useState<boolean>(false);
  const [foundMirrorAnomalies, setFoundMirrorAnomalies] = useState<string[]>([]);

  const [selectedSample, setSelectedSample] = useState<number>(0);
  const [selectedReagent, setSelectedReagent] = useState<number>(0);
  const [toxResult, setToxResult] = useState<string>('');

  const [evpFreq, setEvpFreq] = useState<number>(58.4);
  const [vhsSecond, setVhsSecond] = useState<number>(4);
  const [litCandlesOrder, setLitCandlesOrder] = useState<number[]>([]);
  const [seanceComplete, setSeanceComplete] = useState<boolean>(false);
  const [phoneAnswered, setPhoneAnswered] = useState<boolean>(false);
  const [morseAnswer, setMorseAnswer] = useState<string>('');

  const [mindSuspect, setMindSuspect] = useState<number>(1);
  const [mindWeapon, setMindWeapon] = useState<number>(0);
  const [mindRoom, setMindRoom] = useState<number>(2);
  const [mindConnected, setMindConnected] = useState<boolean>(false);

  const [interrogatedCharIdx, setInterrogatedCharIdx] = useState<number>(0);
  const [interrogationQIdx, setInterrogationQIdx] = useState<number>(0);
  const [polygraphSpike, setPolygraphSpike] = useState<number>(82);

  const [candleUnderDiary, setCandleUnderDiary] = useState<boolean>(false);

  const [inspectedGuestIdx, setInspectedGuestIdx] = useState<number>(2);
  const [doppelgangerUnmasked, setDoppelgangerUnmasked] = useState<boolean>(false);

  const [corridorStage, setCorridorStage] = useState<number>(1);
  const [escapedRoom13, setEscapedRoom13] = useState<boolean>(false);
  const [horrorIdeasGroupFilter, setHorrorIdeasGroupFilter] = useState<
    'all' | 'classic' | 'haunted-0333' | 'creepy-cute'
  >('all');
  const [showAllHorrorIdeas, setShowAllHorrorIdeas] = useState<boolean>(false);

  const suspectCharacters = useMemo(() => {
    if (characters.length >= 3) return characters.slice(0, 4);
    return [
      {
        id: 'suspect-velvet',
        name: 'Scarlett Velvet',
        emoji: '🕵️‍♀️',
        roleTitle: 'Thám Tử Nhung Đỏ',
      },
      {
        id: 'suspect-noctis',
        name: 'Bá Tước Noctis',
        emoji: '🧛',
        roleTitle: 'Chủ Nhân Hầm Rượu Đêm',
      },
      {
        id: 'suspect-evelyn',
        name: 'Evelyn Rối Sứ',
        emoji: '🪆',
        roleTitle: 'Nghệ Nhân Khâu Búp Bê',
      },
      {
        id: 'suspect-sebastian',
        name: 'Quản Gia Sebastian',
        emoji: '🕯️',
        roleTitle: 'Người Pha Trà Nửa Đêm',
      },
    ];
  }, [characters]);

  const isVisible = (id: Exclude<StandaloneFeatureId, 'all'>) =>
    selectedFeatureFilter === 'all' || selectedFeatureFilter === id;

  const veilAlpha = wallpaperState.cardVeilOpacity / 100;
  const brightVeil = Math.max(0.18, veilAlpha * 0.56);
  const cardBgCssImage =
    wallpaperState.cardDisplayMode === 'wallpaper-cards' && activeWallpaper.url
      ? `linear-gradient(rgba(10, 4, 6, ${brightVeil}), rgba(14, 5, 8, ${Math.min(0.76, brightVeil + 0.06)})), url("${activeWallpaper.url}")`
      : `linear-gradient(rgba(10, 4, 6, ${Math.min(0.78, brightVeil + 0.14)}), rgba(14, 5, 8, ${Math.min(0.84, brightVeil + 0.18)}))`;
  const cardBgCssColor = `rgba(12, 5, 8, ${Math.min(0.72, brightVeil + 0.08)})`;

  return (
    <div
      className={`horror-corner-scope space-y-6 pb-16 relative transition-all tbgm-permanent-white text-white ${
        horrorGlitchEnabled && sanity < 55
          ? 'ring-4 ring-rose-500/70 rounded-[32px] p-2'
          : ''
      }`}
      style={
        {
          '--horror-card-bg-image': cardBgCssImage,
          '--horror-card-bg-color': cardBgCssColor,
        } as React.CSSProperties
      }
    >
      <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-amber-500/40 tbgm-permanent-white text-white shadow-xl">
        {HeaderBar}
      </div>

      <Suspense fallback={null}>
        <HauntedStreetVaultBar />
      </Suspense>

      {showBloodHandprint && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            className="p-6 rounded-3xl border-2 border-rose-500/80 tbgm-permanent-white text-white text-center space-y-2 shadow-2xl max-w-sm bg-cover bg-center"
            style={{
              backgroundImage: `linear-gradient(rgba(18, 4, 8, 0.84), rgba(12, 2, 5, 0.9)), url("${activeWallpaper.url}")`,
            }}
          >
            <div className="text-4xl">🩸🖐️🕯️</div>
            <div className="font-display font-bold text-base">
              CẢNH BÁO TÂM LINH: NHỊP TIM TĂNG VỌT ({bpm} BPM)
            </div>
            <p className="text-xs font-semibold text-rose-100">
              “Đừng đoán mò nữa... Kẻ thủ ác đang đứng ngay phía sau tấm gương của anh đấy.”
            </p>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* THANH ĐIỀU KHIỂN CHUNG, KHO ẢNH NỀN TẢI TỪ MÁY & 18 Ô KHUNG RIÊNG LẺ  */}
      {/* ==================================================================== */}
      <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-amber-500/40 tbgm-permanent-white text-white shadow-xl space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-rose-950/80 border border-rose-500/50 text-xs font-extrabold tbgm-permanent-white text-white">
                🕯️ {STANDALONE_FEATURE_CARDS.length} Ô Khung Riêng Lẻ · {TOTAL_HORROR_CHAPTERS} Chương ({ (TOTAL_HORROR_CHAPTERS * RIDDLES_PER_CHAPTER).toLocaleString('vi-VN') } Câu Đố)
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/50 text-xs font-extrabold tbgm-permanent-white text-white">
                🗝️ Tang vật: {unlockedArtifacts.length}/{CURSED_ARTIFACTS.length}
              </span>
              <span className="px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/50 text-xs font-extrabold tbgm-permanent-white text-white">
                🕛 Reset 00:00: <HorrorMidnightCountdown />
              </span>
            </div>
          </div>

          {/* Quick Action Buttons: Custom Wallpaper Gallery + Ambient Horror Audio */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowWallpaperGallery((v) => !v)}
              className={`h-10 px-4 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer tbgm-permanent-white text-white shadow-2xs ${
                showWallpaperGallery
                  ? 'bg-amber-800/85 border-amber-400'
                  : 'bg-black/55 border-amber-500/50 hover:bg-amber-950/75'
              }`}
            >
              <ImagePlus className="w-4 h-4" />
              <span>🖼️ Kho Ảnh Nền Kinh Dị (Tải Từ Máy &amp; Kho Ảnh)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const nextVal = !settings.ambientHorrorAudioEnabled;
                updateSettings((p) => ({ ...p, ambientHorrorAudioEnabled: nextVal }));
                pushToast(
                  nextVal
                    ? '🕯️ Đã BẬT Âm Thanh Rùng Rợn Nền (Gió hú & Sàn gỗ cót két)!'
                    : '🔇 Đã TẮT Âm Thanh Rùng Rợn Nền.',
                  'sparkle'
                );
              }}
              className={`h-10 px-4 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer tbgm-permanent-white text-white shadow-2xs ${
                settings.ambientHorrorAudioEnabled
                  ? 'bg-rose-800/85 border-rose-400'
                  : 'bg-black/55 border-rose-500/45 hover:bg-rose-950/70'
              }`}
            >
              {settings.ambientHorrorAudioEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span>
                Âm Thanh Rùng Rợn: {settings.ambientHorrorAudioEnabled ? 'BẬT' : 'TẮT'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => bakeryAudio.playHorrorSampleOnce('creak')}
              className="h-10 px-3 rounded-full bg-amber-950/75 hover:bg-amber-900/85 border-2 border-amber-500/50 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white"
              title="Nghe thử tiếng sàn gỗ cót két"
            >
              🪵 Sàn Cót Két
            </button>

            <button
              type="button"
              onClick={() => bakeryAudio.playHorrorSampleOnce('wind')}
              className="h-10 px-3 rounded-full bg-purple-950/75 hover:bg-purple-900/85 border-2 border-purple-500/50 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white"
              title="Nghe thử tiếng gió đêm hú"
            >
              🌬️ Gió Đêm Hú
            </button>
          </div>
        </div>

        {/* ================================================================== */}
        {/* KHO ẢNH NỀN GÓC KINH DỊ RIÊNG BIỆT (TẢI TỪ MÁY + KHO ẢNH WEB)       */}
        {/* ================================================================== */}
        {showWallpaperGallery && (
          <div className="p-4 rounded-2xl bg-black/55 border-2 border-amber-500/45 space-y-3 tbgm-permanent-white text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base tbgm-permanent-white text-white">
                  🖼️ Kho Ảnh Nền Riêng Của Góc Kinh Dị (Đã Xoá Hết Nền Cũ)
                </h3>
                <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
                  Áp dụng riêng lẻ cho toàn bộ Góc Kinh Dị / Trinh Thám — giữ nguyên tiệm bánh ngọt ngào ở các trang khác. Ảnh tải lên tự nén WebP siêu nhẹ!
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={wallpaperFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void handleUploadHorrorWallpaper(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingWallpaper}
                  onClick={() => wallpaperFileInputRef.current?.click()}
                  className="h-9 px-4 rounded-full bg-rose-800/85 hover:bg-rose-700 border-2 border-amber-400/70 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer tbgm-permanent-white text-white shadow-2xs"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>
                    {isUploadingWallpaper
                      ? 'Đang nén ảnh siêu nhẹ...'
                      : '📤 Tải Ảnh Nền Kinh Dị Từ Máy'}
                  </span>
                </button>
              </div>
            </div>

            {/* Chế độ hiển thị nền riêng lẻ trong Góc Kinh Dị */}
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-black/45 border border-amber-500/35">
              <span className="text-xs font-extrabold">🎭 Kiểu hiển thị nền trong Góc Kinh Dị:</span>
              <button
                type="button"
                onClick={() =>
                  setWallpaperState((prev) => ({ ...prev, cardDisplayMode: 'wallpaper-cards' }))
                }
                className={`h-8 px-3 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                  wallpaperState.cardDisplayMode === 'wallpaper-cards'
                    ? 'bg-rose-800/90 border-amber-400'
                    : 'bg-black/55 border-amber-500/40'
                }`}
              >
                🏮 Phủ Ảnh Nền Lên Toàn Bộ Ô Khung &amp; Vùng Trắng
              </button>
              <button
                type="button"
                onClick={() =>
                  setWallpaperState((prev) => ({ ...prev, cardDisplayMode: 'frosted' }))
                }
                className={`h-8 px-3 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                  wallpaperState.cardDisplayMode === 'frosted'
                    ? 'bg-amber-800/85 border-amber-400'
                    : 'bg-black/55 border-amber-500/40'
                }`}
              >
                🌑 Nền Toàn Màn Hình + Ô Khung Kính Tối
              </button>
            </div>

            {/* Thanh chỉnh độ tối lớp phủ bảo vệ chữ trắng */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 rounded-xl bg-black/45 border border-amber-500/35 text-xs font-extrabold tbgm-permanent-white text-white">
              <span>🕯️ Độ tối lớp phủ nền bảo vệ chữ trắng ({wallpaperState.cardVeilOpacity}%):</span>
              <input
                type="range"
                min={35}
                max={92}
                step={2}
                value={wallpaperState.cardVeilOpacity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setWallpaperState((prev) => ({ ...prev, cardVeilOpacity: val }));
                }}
                className="flex-1 accent-amber-500 cursor-pointer"
              />
              <span className="text-[11px] font-semibold">
                (Kéo thấp để thấy rõ ảnh nền đèn lồng lá phong xuyên qua các ô khung)
              </span>
            </div>

            {/* Danh sách ảnh nền mặc định + ảnh tải từ máy + ảnh từ Kho Ảnh web */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {allWallpapers.map((wp) => {
                const isSelected = wp.id === activeWallpaper.id;
                return (
                  <div
                    key={wp.id}
                    className={`rounded-2xl border-2 p-2 flex flex-col justify-between gap-2 transition-all tbgm-permanent-white text-white ${
                      isSelected
                        ? 'border-amber-400 bg-rose-950/75 shadow-sm'
                        : 'border-amber-500/30 bg-black/55 hover:bg-rose-950/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setWallpaperState((prev) => ({ ...prev, activeId: wp.id }));
                        bakeryAudio.playChime(520);
                        pushToast(`🕯️ Đã áp dụng nền "${wp.name}" riêng cho Góc Kinh Dị!`, 'sparkle');
                      }}
                      className="text-left space-y-1.5 cursor-pointer w-full"
                    >
                      <div
                        className="h-20 w-full rounded-xl border border-amber-500/40 bg-black flex items-center justify-center overflow-hidden"
                        style={{
                          backgroundImage: `url("${wp.url}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />
                      <div className="text-[11px] font-extrabold line-clamp-2">
                        {isSelected ? '✓ ' : ''}
                        {wp.name}
                      </div>
                    </button>

                    {wp.isCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          setWallpaperState((prev) => {
                            const nextItems = prev.items.filter((item) => item.id !== wp.id);
                            return {
                              ...prev,
                              items: nextItems,
                              activeId:
                                prev.activeId === wp.id
                                  ? BUILTIN_HORROR_WALLPAPERS[0].id
                                  : prev.activeId,
                            };
                          });
                          pushToast('🗑️ Đã xoá ảnh nền tải lên khỏi kho.', 'info');
                        }}
                        className="h-7 px-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-[10px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer tbgm-permanent-white text-white"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Xoá ảnh này</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filter pills: Show All 18 Standalone Frames OR Focus 1 Standalone Frame */}
        <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap tbgm-no-scrollbar pt-2 border-t border-amber-500/35">
          <button
            type="button"
            onClick={() => setSelectedFeatureFilter('all')}
            className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
              selectedFeatureFilter === 'all'
                ? 'bg-rose-800/90 border-amber-400 shadow-2xs'
                : 'bg-black/55 border-amber-500/35 hover:bg-rose-950/70'
            }`}
          >
            ✨ Hiện Tất Cả {STANDALONE_FEATURE_CARDS.length} Ô Khung Riêng Lẻ
          </button>
          {STANDALONE_FEATURE_CARDS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFeatureFilter(f.id)}
              className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                selectedFeatureFilter === f.id
                  ? 'bg-rose-800/90 border-amber-400 shadow-2xs'
                  : 'bg-black/55 border-amber-500/35 hover:bg-rose-950/70'
              }`}
            >
              {f.icon} {f.title}
            </button>
          ))}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* KHO NHẠC MA ÁM + GẮN LINK YOUTUBE + RANDOM MỖI LẦN TRUY CẬP TÍNH NĂNG */}
      {/* ==================================================================== */}
      <HauntedMusicArchiveBar
        featureAccessKey={`horror-${visitNonce}-${selectedFeatureFilter}`}
        contextLabel="Góc Kinh Dị / Trinh Thám"
      />

      {/* ==================================================================== */}
      {/* LƯỚI Ô KHUNG TÍNH NĂNG ĐỘC LẬP RIÊNG LẺ (MỖI TÍNH NĂNG 1 KHUNG)       */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Suspense fallback={null}>
          {/* 50 TÍNH NĂNG MỞ RỘNG KHU MA ÁM */}
          {(isVisible('haunted-50-hub') || selectedFeatureFilter === 'dual-ending') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <Haunted50HubPanel onRewardHorror={handleMinigameReward} />
            </div>
          )}

          {/* KHO 56 HIỆU ỨNG HOẠT ẢNH RÙNG RỢN KINH DỊ */}
          {selectedFeatureFilter === 'horror-effects' && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <HorrorEffectsStudioPanel
                onEffectActivated={(ef, unlockedBadge) => {
                  if (unlockedBadge) {
                    pushToast(
                      `🏅 Mở khóa Huy Hiệu Kinh Dị mới: ${unlockedBadge} (từ ${ef.name})!`,
                      'sparkle'
                    );
                  }
                }}
              />
            </div>
          )}

          {/* TỦ LƯU TRỮ HUY HIỆU KINH DỊ */}
          {selectedFeatureFilter === 'horror-badges' && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <HorrorBadgeCabinetPanel
                solvedCasesCount={solvedCases.length}
                artifactsCount={unlockedArtifacts.length}
                onBadgeCollected={(badge) =>
                  pushToast(
                    `🏅 Đã cất giữ Huy Hiệu "${badge.emoji} ${badge.title}" vào Tủ Huy Hiệu Kinh Dị!`,
                    'sparkle'
                  )
                }
              />
            </div>
          )}

          {/* SCARLET KINGDOM — 120 MINIGAME KINH DỊ */}
          {selectedFeatureFilter === 'scarlet-kingdom' && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <ScarletKingdomView onBack={() => setSelectedFeatureFilter('dual-ending')} />
            </div>
          )}

          {/* 12 MINIGAME KINH DỊ / TRINH THÁM */}
          {selectedFeatureFilter === 'horror-minigames' && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <HorrorMinigamesPanel onRewardHorror={handleMinigameReward} />
            </div>
          )}
          {/* 8 KHUNG MỚI: NỬA ĐÊM 00:00, GƯƠNG CỔ, VỤ ÁN MA, BÚP BÊ SỨ, RADIO LẠ, NHẬT KÝ, CỬA CẤM & RẠP BÓNG MA */}
          {isVisible('midnight-mode') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="midnight-mode" />
            </div>
          )}
          {isVisible('cursed-mirror') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="cursed-mirror" />
            </div>
          )}
          {isVisible('haunted-cases') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="haunted-cases" />
            </div>
          )}
          {isVisible('porcelain-dolls') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="porcelain-dolls" />
            </div>
          )}
          {isVisible('ghost-radio') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="ghost-radio" />
            </div>
          )}
          {isVisible('blood-diary') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="blood-diary" />
            </div>
          )}
          {isVisible('forbidden-door') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <SpookyMysteryFeatures activeId="forbidden-door" />
            </div>
          )}
          {isVisible('shadow-theater') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <CreepyCuteFeatures activeId="shadow-theater" />
            </div>
          )}

          {/* KHUNG RIÊNG 19: 🎪 RẠP XIẾC QUỶ ÁM (RESET 00:00 MỖI NGÀY) */}
          {isVisible('haunted-circus') && (
            <div className="lg:col-span-2 tbgm-perf-grid-card">
              <HauntedCircusPanel
                onRewardCircus={onRewardHorror}
                onCircusChill={triggerHorrorShock}
              />
            </div>
          )}
        </Suspense>

        {/* KHUNG RIÊNG 18 (ĐẶT LÊN ĐẦU ĐỂ ANH DỄ DÀNG CHƠI 850 CHƯƠNG × 105 CÂU ĐỐ): */}
        {isVisible('dual-ending') && (
          <div className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl lg:col-span-2">
            {/* Header & Mode Switch (850 Chương vs Kỳ Án AI) */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-amber-500/30">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Skull className="w-5 h-5 text-amber-300" />
                  <h3 className="font-display font-bold text-base sm:text-xl tbgm-permanent-white text-white">
                    🩸 Kho 850 Chương Câu Đố Kinh Dị (105 Câu Đố Rùng Rợn / Chương) &amp; Kết Cục Đa Nhánh
                  </h3>
                </div>
                <p className="text-xs font-semibold tbgm-permanent-white text-white/95">
                  Tổng cộng <strong>850 Chương × 105 Câu đố = 89.250 câu đố rùng rợn</strong> · Tự động tạo câu đố random mới sau <strong>10 giây</strong> &amp; tự động reset lúc <strong>00:00 mỗi ngày</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRiddleSourceMode('850-chapters')}
                  className={`h-9 px-3.5 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                    riddleSourceMode === '850-chapters'
                      ? 'bg-rose-800/90 border-amber-400'
                      : 'bg-black/55 border-amber-500/40 hover:bg-rose-950/70'
                  }`}
                >
                  📖 850 Chương Câu Đố ({RIDDLES_PER_CHAPTER} Câu/Chương)
                </button>
                <button
                  type="button"
                  onClick={() => setRiddleSourceMode('ai-special')}
                  className={`h-9 px-3.5 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                    riddleSourceMode === 'ai-special'
                      ? 'bg-purple-800/90 border-amber-400'
                      : 'bg-black/55 border-purple-500/45 hover:bg-purple-950/70'
                  }`}
                >
                  🪦 Kỳ Án Đặc Biệt &amp; AI ({casesList.length})
                </button>
              </div>
            </div>

            {/* Thanh Tự Động Random 10 Giây & Đếm Ngược Reset 00:00 Mỗi Ngày */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-black/45 border-2 border-amber-500/35 tbgm-permanent-white text-white">
              {/* Cột 1: 10-second Auto-Random Riddle Spawner */}
              <div className="p-3 rounded-xl bg-black/50 border border-rose-500/40 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold">
                    🎲 Tự Động Random Sau 10 Giây:
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-900/85 border border-rose-400/60 font-mono-num text-xs font-extrabold">
                    <AutoRandomRiddleCountdown
                      enabled={autoRandom10sEnabled}
                      isChaptersMode={riddleSourceMode === '850-chapters'}
                      resetNonce={randomResetNonce}
                      onTriggerRandom={() => rollRandom850Riddle(false)}
                    />
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoRandom10sEnabled((v) => !v);
                      setRandomResetNonce((n) => n + 1);
                    }}
                    className={`h-8 px-3 rounded-full text-[11px] font-extrabold border-2 inline-flex items-center gap-1 cursor-pointer tbgm-permanent-white text-white ${
                      autoRandom10sEnabled
                        ? 'bg-emerald-900/80 border-emerald-400/70'
                        : 'bg-amber-900/80 border-amber-400/70'
                    }`}
                  >
                    {autoRandom10sEnabled ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Tạm Dừng 10s</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Bật Random 10s</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => rollRandom850Riddle(true)}
                    className="h-8 px-3 rounded-full bg-rose-800/85 hover:bg-rose-700 border-2 border-amber-400/60 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer tbgm-permanent-white text-white"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Random Ngay</span>
                  </button>
                </div>
              </div>

              {/* Cột 2: 00:00 Midnight Daily Reset */}
              <div className="p-3 rounded-xl bg-black/50 border border-purple-500/40 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Reset Câu Đố 00:00 Mỗi Ngày:</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-900/85 border border-purple-400/60 font-mono-num text-xs font-extrabold">
                    ⏳ <HorrorMidnightCountdown />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold">
                    Đã giải hôm nay ({dailyDateKey}): <strong>{dailySolvedCount}</strong> câu
                  </span>
                  <button
                    type="button"
                    onClick={handleManualMidnightResetNow}
                    className="h-8 px-2.5 rounded-full bg-purple-900/75 hover:bg-purple-800 border border-purple-400/60 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer tbgm-permanent-white text-white"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Ngay</span>
                  </button>
                </div>
              </div>

              {/* Cột 3: Tiến Độ Chương & Hồi Hiện Tại */}
              <div className="p-3 rounded-xl bg-black/50 border border-amber-500/45 flex flex-col justify-between gap-1.5">
                <div className="text-xs font-extrabold">
                  {currentChapterArc.arcEmoji} {currentChapterArc.arcTitle}
                </div>
                <div className="text-[11px] font-bold text-amber-100">
                  📍 Bối cảnh: {currentChapterArc.arcLocation}
                </div>
                <div className="text-[11px] font-mono-num font-extrabold text-white">
                  Đang mở: Chương {selectedChapter}/{TOTAL_HORROR_CHAPTERS} · Câu đố #{selectedRiddleNum}/{RIDDLES_PER_CHAPTER}
                </div>
              </div>
            </div>

            {/* Bộ Điều Hướng 850 Chương & 105 Câu Đố / Chương (Gọn Gàng + Ấn Vào Lướt Dọc) */}
            {riddleSourceMode === '850-chapters' ? (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-black/45 border-2 border-amber-500/40 space-y-3 tbgm-permanent-white text-white">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Thanh Chọn Chương (Ấn vào mở danh sách lướt dọc 1 → 850) */}
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>📖 Chọn Chương (1 → {TOTAL_HORROR_CHAPTERS})</span>
                      <span className="text-[11px] text-amber-200">
                        {currentChapterArc.arcEmoji} Hồi {currentChapterArc.arcIndex}/17
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          const prevChap =
                            selectedChapter <= 1 ? TOTAL_HORROR_CHAPTERS : selectedChapter - 1;
                          setSelectedChapter(prevChap);
                          setChapterJumpInput(String(prevChap));
                          setSolvedCurrentCase(false);
                          setEndingChoice('none');
                          setCaseFeedback('');
                        }}
                        className="w-9 h-10 shrink-0 rounded-xl bg-black/60 hover:bg-amber-950/80 border-2 border-amber-500/55 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white flex items-center justify-center"
                        title="Chương trước"
                      >
                        ◀
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setChapterPickerArcFilter(currentChapterArc.arcIndex);
                          setChapterSearchQuery('');
                          setActivePickerSheet('chapters');
                        }}
                        className="flex-1 min-w-0 h-10 px-3 rounded-xl border-2 border-amber-500/55 bg-black/60 hover:bg-amber-950/75 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white flex items-center justify-between gap-2 shadow-2xs"
                      >
                        <span className="truncate text-left">
                          {getHorrorChapterTitle(selectedChapter)}
                        </span>
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const nextChap =
                            selectedChapter >= TOTAL_HORROR_CHAPTERS ? 1 : selectedChapter + 1;
                          setSelectedChapter(nextChap);
                          setChapterJumpInput(String(nextChap));
                          setSolvedCurrentCase(false);
                          setEndingChoice('none');
                          setCaseFeedback('');
                        }}
                        className="w-9 h-10 shrink-0 rounded-xl bg-black/60 hover:bg-amber-950/80 border-2 border-amber-500/55 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white flex items-center justify-center"
                        title="Chương tiếp theo"
                      >
                        ▶
                      </button>
                    </div>
                  </div>

                  {/* Thanh Chọn Câu Đố Trong Chương (Ấn vào mở danh sách lướt dọc 1 → 105) */}
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>🕯️ Chọn Câu Đố (1 → {RIDDLES_PER_CHAPTER} câu/chương)</span>
                      <span className="text-[11px] text-rose-200">
                        Chương {selectedChapter}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          const prevR =
                            selectedRiddleNum <= 1 ? RIDDLES_PER_CHAPTER : selectedRiddleNum - 1;
                          setSelectedRiddleNum(prevR);
                          setSolvedCurrentCase(false);
                          setEndingChoice('none');
                          setCaseFeedback('');
                          setRandomResetNonce((n) => n + 1);
                        }}
                        className="w-9 h-10 shrink-0 rounded-xl bg-black/60 hover:bg-rose-950/80 border-2 border-rose-500/55 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white flex items-center justify-center"
                        title="Câu đố trước"
                      >
                        ◀
                      </button>

                      <button
                        type="button"
                        onClick={() => setActivePickerSheet('riddles')}
                        className="flex-1 min-w-0 h-10 px-3 rounded-xl border-2 border-rose-500/55 bg-black/60 hover:bg-rose-950/75 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white flex items-center justify-between gap-2 shadow-2xs"
                      >
                        <span className="truncate text-left">
                          {solvedCases.includes(`horror-ch${selectedChapter}-r${selectedRiddleNum}`)
                            ? '✓ '
                            : '🕯️ '}
                          Câu đố #{selectedRiddleNum} / {RIDDLES_PER_CHAPTER} (Lướt dọc chọn câu)
                        </span>
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const nextR =
                            selectedRiddleNum >= RIDDLES_PER_CHAPTER ? 1 : selectedRiddleNum + 1;
                          setSelectedRiddleNum(nextR);
                          setSolvedCurrentCase(false);
                          setEndingChoice('none');
                          setCaseFeedback('');
                          setRandomResetNonce((n) => n + 1);
                        }}
                        className="w-9 h-10 shrink-0 rounded-xl bg-black/60 hover:bg-rose-950/80 border-2 border-rose-500/55 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white flex items-center justify-center"
                        title="Câu đố tiếp theo"
                      >
                        ▶
                      </button>
                    </div>
                  </div>
                </div>

                {/* Modal / Bottom Sheet Lướt Dọc Chọn Chương (1 → 850) hoặc Câu Đố (1 → 105) */}
                {activePickerSheet !== 'none' && (
                  <div
                    className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-2 sm:p-4"
                    onClick={() => setActivePickerSheet('none')}
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="w-full max-w-xl max-h-[82vh] rounded-3xl border-2 border-amber-500/60 shadow-2xl flex flex-col overflow-hidden tbgm-permanent-white text-white bg-cover bg-center"
                      style={{
                        backgroundImage: `linear-gradient(rgba(10, 4, 6, 0.84), rgba(14, 5, 8, 0.9)), url("${activeWallpaper.url}")`,
                      }}
                    >
                      {/* Header Sheet */}
                      <div className="p-4 border-b border-amber-500/35 bg-black/55 flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-display font-bold text-base sm:text-lg">
                            {activePickerSheet === 'chapters'
                              ? `📖 Lướt Dọc Chọn Chương (1 → ${TOTAL_HORROR_CHAPTERS})`
                              : `🕯️ Lướt Dọc Chọn Câu Đố — Chương ${selectedChapter} (1 → ${RIDDLES_PER_CHAPTER})`}
                          </h4>
                          <p className="text-[11px] font-semibold text-white/85">
                            {activePickerSheet === 'chapters'
                              ? 'Vuốt lướt dọc để chọn bất kỳ chương nào hoặc lọc theo từng Hồi.'
                              : 'Vuốt lướt dọc và chạm để mở ngay bất kỳ câu đố nào trong chương.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActivePickerSheet('none')}
                          className="w-8 h-8 rounded-full bg-black/60 border border-amber-500/50 text-white flex items-center justify-center cursor-pointer shrink-0 hover:bg-rose-950/80"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {activePickerSheet === 'chapters' ? (
                        <>
                          {/* Tìm kiếm số chương hoặc nhảy nhanh + chọn Hồi */}
                          <div className="p-3 border-b border-amber-500/30 space-y-2.5 bg-black/45">
                            <div className="flex items-center gap-2">
                              <div className="relative flex-1 min-w-0">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-amber-300" />
                                <input
                                  type="text"
                                  value={chapterSearchQuery}
                                  onChange={(e) => setChapterSearchQuery(e.target.value)}
                                  placeholder="Tìm số chương (vd: 274) hoặc tên chương..."
                                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-amber-500/50 bg-black/65 text-xs font-bold tbgm-permanent-white text-white"
                                />
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <input
                                  type="number"
                                  min={1}
                                  max={TOTAL_HORROR_CHAPTERS}
                                  value={chapterJumpInput}
                                  onChange={(e) => setChapterJumpInput(e.target.value)}
                                  className="w-16 h-9 px-2 rounded-xl border border-amber-500/50 bg-black/65 text-xs font-mono-num font-extrabold tbgm-permanent-white text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const parsed = Math.max(
                                      1,
                                      Math.min(TOTAL_HORROR_CHAPTERS, Number(chapterJumpInput) || 1)
                                    );
                                    setSelectedChapter(parsed);
                                    setSelectedRiddleNum(1);
                                    setChapterJumpInput(String(parsed));
                                    setSolvedCurrentCase(false);
                                    setEndingChoice('none');
                                    setCaseFeedback('');
                                    setActivePickerSheet('none');
                                  }}
                                  className="h-9 px-3 rounded-xl bg-amber-700/85 hover:bg-amber-600 border border-amber-400 text-xs font-extrabold cursor-pointer text-white"
                                >
                                  Đi Tới
                                </button>
                              </div>
                            </div>

                            {/* Thanh lướt chọn Hồi (17 Hồi hoặc Tất Cả 850 Chương) */}
                            <div className="flex items-center gap-1.5 overflow-x-auto tbgm-no-scrollbar pb-0.5">
                              <button
                                type="button"
                                onClick={() => setChapterPickerArcFilter('all')}
                                className={`shrink-0 h-7 px-3 rounded-full text-[11px] font-extrabold border cursor-pointer text-white ${
                                  chapterPickerArcFilter === 'all'
                                    ? 'bg-rose-800/90 border-amber-400'
                                    : 'bg-black/55 border-amber-500/40'
                                }`}
                              >
                                Tất Cả (1–850)
                              </button>
                              {HORROR_CHAPTER_ARCS.map((arc) => (
                                <button
                                  key={arc.arcIndex}
                                  type="button"
                                  onClick={() => setChapterPickerArcFilter(arc.arcIndex)}
                                  className={`shrink-0 h-7 px-3 rounded-full text-[11px] font-extrabold border cursor-pointer text-white ${
                                    chapterPickerArcFilter === arc.arcIndex
                                      ? 'bg-rose-800/90 border-amber-400'
                                      : 'bg-black/55 border-amber-500/40'
                                  }`}
                                >
                                  {arc.arcEmoji} Hồi {arc.arcIndex} ({arc.startChapter}–{arc.endChapter})
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Danh sách Chương Lướt Dọc */}
                          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                            {(() => {
                              const q = chapterSearchQuery.trim().toLowerCase();
                              const list: number[] = [];
                              if (q) {
                                for (let ch = 1; ch <= TOTAL_HORROR_CHAPTERS; ch++) {
                                  const title = getHorrorChapterTitle(ch).toLowerCase();
                                  if (String(ch).includes(q) || title.includes(q)) {
                                    list.push(ch);
                                  }
                                }
                              } else if (chapterPickerArcFilter === 'all') {
                                for (let ch = 1; ch <= TOTAL_HORROR_CHAPTERS; ch++) {
                                  list.push(ch);
                                }
                              } else {
                                const arc =
                                  HORROR_CHAPTER_ARCS.find(
                                    (a) => a.arcIndex === chapterPickerArcFilter
                                  ) || HORROR_CHAPTER_ARCS[0];
                                for (let ch = arc.startChapter; ch <= arc.endChapter; ch++) {
                                  list.push(ch);
                                }
                              }

                              if (list.length === 0) {
                                return (
                                  <div className="py-8 text-center text-xs font-bold opacity-85">
                                    Không tìm thấy chương phù hợp...
                                  </div>
                                );
                              }

                              return list.map((chNum) => {
                                const active = chNum === selectedChapter;
                                const arc = getHorrorArcForChapter(chNum);
                                return (
                                  <button
                                    key={chNum}
                                    type="button"
                                    onClick={() => {
                                      setSelectedChapter(chNum);
                                      setSelectedRiddleNum(1);
                                      setChapterJumpInput(String(chNum));
                                      setSolvedCurrentCase(false);
                                      setEndingChoice('none');
                                      setCaseFeedback('');
                                      setActivePickerSheet('none');
                                      bakeryAudio.playChime(520);
                                    }}
                                    className={`w-full p-3 rounded-2xl border-2 text-left flex items-center justify-between gap-2 cursor-pointer transition-all text-white ${
                                      active
                                        ? 'bg-rose-900/85 border-amber-400 shadow-xs'
                                        : 'bg-black/50 hover:bg-rose-950/70 border-amber-500/30'
                                    }`}
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs sm:text-sm font-extrabold truncate">
                                        {getHorrorChapterTitle(chNum)}
                                      </div>
                                      <div className="text-[11px] font-semibold text-amber-100/85 truncate">
                                        {arc.arcEmoji} {arc.arcTitle} · {RIDDLES_PER_CHAPTER} câu đố
                                      </div>
                                    </div>
                                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-black/60 border border-amber-400/50 text-[11px] font-mono-num font-extrabold">
                                      {active ? 'Đang mở' : `Ch.${chNum}`}
                                    </span>
                                  </button>
                                );
                              });
                            })()}
                          </div>
                        </>
                      ) : (
                        /* Danh sách 105 Câu Đố Lướt Dọc */
                        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                          {Array.from({ length: RIDDLES_PER_CHAPTER }, (_, idx) => {
                            const rNum = idx + 1;
                            const rId = `horror-ch${selectedChapter}-r${rNum}`;
                            const isSolved = solvedCases.includes(rId);
                            const active = rNum === selectedRiddleNum;
                            return (
                              <button
                                key={rNum}
                                type="button"
                                onClick={() => {
                                  setSelectedRiddleNum(rNum);
                                  setSolvedCurrentCase(false);
                                  setEndingChoice('none');
                                  setCaseFeedback('');
                                  setRandomResetNonce((n) => n + 1);
                                  setActivePickerSheet('none');
                                  bakeryAudio.playChime(580);
                                }}
                                className={`w-full p-3 rounded-2xl border-2 text-left flex items-center justify-between gap-2 cursor-pointer transition-all text-white ${
                                  active
                                    ? 'bg-rose-900/85 border-amber-400 shadow-xs'
                                    : 'bg-black/50 hover:bg-rose-950/70 border-amber-500/30'
                                }`}
                              >
                                <div className="font-extrabold text-xs sm:text-sm">
                                  {isSolved ? '✓ ' : '🕯️ '}
                                  Câu đố #{rNum} / {RIDDLES_PER_CHAPTER} (Chương {selectedChapter})
                                </div>
                                <span
                                  className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                                    active
                                      ? 'bg-rose-800 border-amber-400'
                                      : isSolved
                                        ? 'bg-emerald-900/80 border-emerald-400/60'
                                        : 'bg-black/60 border-amber-500/40'
                                  }`}
                                >
                                  {active ? 'Đang làm' : isSolved ? 'Đã giải' : 'Mở câu'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Tab Kỳ Án Đặc Biệt & AI */
              <div className="flex flex-wrap items-center gap-1.5">
                {casesList.map((cs, i) => (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => {
                      setActiveCaseIdx(i);
                      setCaseFeedback('');
                      setSolvedCurrentCase(false);
                      setEndingChoice('none');
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer transition-all tbgm-permanent-white text-white ${
                      activeCaseIdx === i
                        ? 'bg-rose-800/90 border-amber-400 shadow-2xs'
                        : 'border-amber-500/40 bg-black/55 hover:bg-rose-950/70'
                    }`}
                  >
                    {solvedCases.includes(cs.id) ? '✓ ' : '🕯️ '}
                    {cs.id.startsWith('ai-cold-case') ? `Kỳ Án AI ${i + 1}` : `Hồ Sơ Đặc Biệt ${i + 1}`}
                  </button>
                ))}
              </div>
            )}

            {/* Nội dung Câu Đố / Kỳ Án Đang Mở */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display font-bold text-lg tbgm-permanent-white text-white">
                  {activePlayableCase.title}
                </div>
                {riddleSourceMode === '850-chapters' && (
                  <span className="px-3 py-1 rounded-full bg-rose-950/85 border border-amber-500/50 text-xs font-mono-num font-extrabold tbgm-permanent-white text-white">
                    {current850Riddle.riddleTitle} · Câu #{selectedRiddleNum}/{RIDDLES_PER_CHAPTER}
                  </span>
                )}
              </div>

              {activePlayableCase.crimeScene && (
                <div className="p-3.5 rounded-2xl bg-black/50 border-2 border-rose-500/45 text-xs sm:text-sm leading-relaxed italic font-semibold tbgm-permanent-white text-white">
                  “{activePlayableCase.crimeScene}”
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {activePlayableCase.clues.map((clue, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-black/50 border border-amber-500/40 text-xs font-semibold tbgm-permanent-white text-white"
                  >
                    🕯️ <strong className="text-amber-200">Manh mối {idx + 1}:</strong> {clue}
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-1">
                <div className="font-extrabold text-sm tbgm-permanent-white text-white">
                  {activePlayableCase.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activePlayableCase.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectCaseAnswer(idx)}
                      className="p-3 rounded-2xl border-2 border-amber-500/40 bg-black/55 hover:bg-rose-950/80 hover:border-amber-400 text-left text-xs sm:text-sm font-extrabold cursor-pointer transition-all tbgm-permanent-white text-white"
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  ))}
                </div>
              </div>

              {caseFeedback && (
                <div className="p-3.5 rounded-2xl bg-amber-950/75 border-2 border-amber-400/70 text-xs sm:text-sm font-extrabold leading-relaxed tbgm-permanent-white text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>{caseFeedback}</span>
                  <button
                    type="button"
                    onClick={() => rollRandom850Riddle(true)}
                    className="shrink-0 h-8 px-3.5 rounded-full bg-rose-800/90 hover:bg-rose-700 border-2 border-amber-400 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white"
                  >
                    🎲 Qua Câu Đố Random Tiếp Theo →
                  </button>
                </div>
              )}

              {/* Lựa chọn Kết Cục Đa Nhánh luôn hiển thị rõ ràng trong khung này */}
              <div className="p-4 rounded-2xl bg-black/50 border-2 border-purple-500/45 space-y-3 tbgm-permanent-white text-white">
                <div className="font-display font-bold text-sm tbgm-permanent-white text-white">
                  ⚖️ Lựa Chọn Kết Cục Đa Nhánh Cho Hồ Sơ Kỳ Án:
                </div>
                <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
                  {solvedCurrentCase
                    ? 'Chân tướng hung thủ đã nằm trong tay anh. Anh sẽ giao nộp chứng cứ cho Công Lý Ánh Sáng hay đốt hồ sơ để trở thành Đồng Lõa Bóng Đêm?'
                    : 'Anh có thể phá án ở trên hoặc chọn ngay hướng phán quyết kết cục cho hồ sơ kỳ án hiện tại:'}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEndingChoice('justice');
                      onRewardHorror({
                        coins: 280,
                        exp: 25,
                        badge: '⚖️ Thẩm Phán Ánh Sáng',
                        toastText: '⚖️ Đã chọn Kết Cục Công Lý: Vạch trần tội ác ra ánh sáng!',
                      });
                    }}
                    className={`h-9 px-4 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                      endingChoice === 'justice'
                        ? 'bg-amber-800/90 border-amber-400'
                        : 'bg-black/55 border-amber-500/45 hover:bg-amber-950/75'
                    }`}
                  >
                    ⚖️ Phán Quyết Công Lý (Công Bố Chân Tướng)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEndingChoice('accomplice');
                      onRewardHorror({
                        coins: 320,
                        exp: 30,
                        badge: '🩸 Đồng Lõa Huyết Nguyệt',
                        toastText: '🩸 Đã chọn Kết Cục Đồng Lõa: Đốt hồ sơ giữ kín bí mật đẫm máu!',
                      });
                    }}
                    className={`h-9 px-4 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                      endingChoice === 'accomplice'
                        ? 'bg-rose-800/90 border-rose-400'
                        : 'bg-black/55 border-rose-500/45 hover:bg-rose-950/75'
                    }`}
                  >
                    🩸 Đồng Lõa Bóng Đêm (Đốt Hồ Sơ Bảo Vệ Hung Thủ)
                  </button>
                </div>

                {endingChoice === 'justice' && (
                  <div className="p-3 rounded-xl bg-amber-950/70 border border-amber-400/60 text-xs font-semibold tbgm-permanent-white text-white">
                    ⚖️ <strong>Kết cục Công Lý:</strong> Hồ sơ vụ án được niêm phong bằng sáp vàng và công bố trên trang nhất Nhật Báo Nhung Đỏ. Danh tiếng Thám Tử của anh vang danh khắp Tiệm Bánh Giấc Mơ!
                  </div>
                )}

                {endingChoice === 'accomplice' && (
                  <div className="p-3 rounded-xl bg-rose-950/75 border border-rose-400/60 text-xs italic font-semibold tbgm-permanent-white text-white space-y-1">
                    <div className="not-italic font-extrabold">
                      🩸 Lời thì thầm của kẻ thủ ác khi anh đốt tập hồ sơ chứng cứ:
                    </div>
                    <p>
                      {activePlayableCase.accompliceConfession ||
                        '“Khi ngọn nến nuốt chửng trang hồ sơ cuối cùng, từ đêm nay sinh mạng và bí mật của em hoàn toàn nằm trong lòng bàn tay anh...”'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 1: 🔦 ĐÈN PIN TIA UV SOI VẾT MÁU HUỲNH QUANG */}
        {isVisible('uv-flashlight') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
                🔦 Đèn Pin Tia UV Soi Vết Máu Huỳnh Quang
              </h3>
              <button
                type="button"
                onClick={() => setUvEnabled((v) => !v)}
                className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-900/80 border border-purple-400/60 tbgm-permanent-white text-white cursor-pointer hover:bg-purple-800"
              >
                {uvEnabled ? 'Tắt Đèn UV' : 'Bật Đèn UV'}
              </button>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Rê chuột hoặc chạm trượt trên bức tường bên dưới để rọi tia cực tím tìm 4 chữ số mật mã viết bằng máu huỳnh quang.
            </p>

            <div
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                setUvPos({ x, y });
              }}
              onTouchMove={(e) => {
                const touch = e.touches[0];
                if (!touch) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.round(((touch.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((touch.clientY - rect.top) / rect.height) * 100);
                setUvPos({ x, y });
              }}
              className="relative h-44 rounded-2xl bg-[#100418]/90 border-2 border-purple-500/50 overflow-hidden cursor-crosshair select-none flex items-center justify-center p-4"
              style={{
                backgroundImage: uvEnabled
                  ? `radial-gradient(circle 110px at ${uvPos.x}% ${uvPos.y}%, rgba(192, 38, 211, 0.52) 0%, rgba(10, 4, 16, 0.94) 100%)`
                  : undefined,
              }}
            >
              <div
                className="text-center space-y-2 transition-opacity tbgm-permanent-white text-white"
                style={{ opacity: uvEnabled ? 1 : 0.14 }}
              >
                <div className="text-xs font-mono-num font-extrabold tracking-wide">
                  🖐️ [DẤU VÂN TAY CHÁY XÉM] · “ĐỪNG TIN NGƯỜI PHA TRÀ”
                </div>
                <div className="text-xl sm:text-2xl font-mono-num font-extrabold px-4 py-1.5 rounded-2xl bg-fuchsia-950/90 border-2 border-fuchsia-400/75 inline-block">
                  MẬT MÃ HẦM XÁC: 7 3 9 4
                </div>
                <div className="text-xs font-extrabold">
                  🩸 Vết máu kéo dài về phía tủ gương cổ...
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={uvCodeInput}
                onChange={(e) => setUvCodeInput(e.target.value)}
                placeholder="Nhập 4 số mật mã soi được (7394)..."
                className="flex-1 h-9 px-3 rounded-full border border-purple-500/50 bg-black/65 text-xs font-mono-num font-extrabold tbgm-permanent-white text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (uvCodeInput.trim() === '7394') {
                    setUvSolved(true);
                    unlockCursedArtifact('artifact-uv-blood-ring');
                  } else {
                    triggerHorrorShock(10, 'Sai mật mã UV! Tiếng khóa sắt rít lên ghê rợn.');
                  }
                }}
                className="h-9 px-4 rounded-full bg-purple-900/85 hover:bg-purple-800 border-2 border-purple-400/65 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
              >
                {uvSolved ? '✓ Đã Mở Hầm' : 'Giải Mã UV'}
              </button>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 2: 📻 MÁY THU THANH TẦN SỐ ÂM GIỚI */}
        {isVisible('evp-radio') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                <Radio className="w-5 h-5 text-amber-300" />
                <span>📻 Máy Thu Thanh Tần Số Âm Giới (EVP Spirit Box)</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-950/85 border border-amber-400/60 font-mono-num text-xs font-extrabold tbgm-permanent-white text-white">
                {evpFreq.toFixed(1)} MHz
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Kéo thanh dò sóng radio về đúng tần số cấm <strong>66.6 MHz</strong> để bắt giọng nói từ cõi âm của nhân chứng.
            </p>

            <input
              type="range"
              min={50.0}
              max={80.0}
              step={0.2}
              value={evpFreq}
              onChange={(e) => {
                const val = Number(e.target.value);
                setEvpFreq(val);
                if (Math.abs(val - 66.6) < 0.15) {
                  unlockCursedArtifact('artifact-evp-tape');
                }
              }}
              className="w-full accent-amber-500 cursor-pointer"
            />

            <div className="p-3.5 rounded-2xl bg-black/50 border-2 border-amber-500/45 font-mono-num text-xs leading-relaxed tbgm-permanent-white text-white">
              {Math.abs(evpFreq - 66.6) < 0.25 ? (
                <div className="space-y-1 font-extrabold">
                  <div>⚡ [TÍN HIỆU EVP 66.6 MHz ĐÃ KHÓA]:</div>
                  <div>
                    “...Kẻ đã khóa cửa hầm không phải khách lạ... Hãy nhìn dưới gấu áo choàng của người giữ chìa khóa...”
                  </div>
                </div>
              ) : (
                <div className="font-semibold text-amber-100/90">
                  [Krrr... xè... nhiễu sóng trắng... Hãy kéo thanh trượt về đúng 66.6 MHz...]
                </div>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 3: 🫀 ĐỒNG HỒ NHỊP TIM & THANH TỈNH TÁO (SANITY METER) */}
        {isVisible('heartbeat-sanity') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                <Activity className="w-5 h-5 text-rose-400" />
                <span>🫀 Đồng Hồ Nhịp Tim &amp; Thanh Tỉnh Táo</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-950/85 border border-rose-400/60 font-mono-num text-xs font-extrabold tbgm-permanent-white text-white">
                {bpm} BPM · Tỉnh táo {sanity}%
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Theo dõi nhịp đập tim và độ tỉnh táo của Chủ Tiệm khi khám phá hiện trường đêm khuya. Khi suy luận sai, nhịp tim sẽ tăng vọt.
            </p>

            <div className="p-3.5 rounded-2xl bg-black/50 border-2 border-rose-500/40 space-y-2 tbgm-permanent-white text-white">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span>🫀 Nhịp tim hiện tại: {bpm} BPM</span>
                <span>🧠 Độ tỉnh táo tinh thần: {sanity}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-black/70 border border-rose-500/45 overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all"
                  style={{ width: `${Math.max(5, Math.min(100, sanity))}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRestoreSanity}
                className="h-9 px-4 rounded-full bg-emerald-900/80 hover:bg-emerald-800 border-2 border-emerald-400/60 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white"
              >
                🍵 Thưởng Trà Bạc Hà Hồi 100% Tỉnh Táo
              </button>
              <button
                type="button"
                onClick={() => {
                  bakeryAudio.playHorrorSampleOnce('heartbeat');
                  triggerHorrorShock(10, 'Tiếng bước chân lạnh buốt vang lên ngay sau lưng!');
                }}
                className="h-9 px-4 rounded-full bg-rose-900/80 hover:bg-rose-800 border-2 border-rose-400/60 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white"
              >
                🫀 Thử Cảm Giác Giật Mình Tăng Nhịp Tim
              </button>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 4: 🪡 BÀN GIẢI PHẪU BÚP BÊ SỨ & BÁNH TART ĐỎ */}
        {isVisible('doll-autopsy') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
              🪡 Bàn Giải Phẫu Búp Bê Sứ &amp; Bánh Tart Huyết Nguyệt
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Chạm vào 3 vị trí khâu chỉ đen để rạch khám nghiệm và gắp di vật bị giấu bên trong.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: 'doll-mouth',
                  title: '🪆 Miệng Búp Bê Khâu Chỉ Đỏ',
                  finding: 'Gắp ra: Chiếc Răng Bạc khắc chữ V.E.L.V.E.T!',
                },
                {
                  id: 'red-tart',
                  title: '🥧 Nhân Bánh Tart Đỏ Thẫm',
                  finding: 'Gắp ra: Mảnh giấy sáp máu ghi giờ tử vong 03:33!',
                },
                {
                  id: 'music-box-heart',
                  title: '🫀 Lõi Hộp Nhạc Dây Cót',
                  finding: 'Gắp ra: Sợi tóc bạc quấn quanh trục bánh răng rỉ máu!',
                },
              ].map((part) => {
                const done = dissectedParts.includes(part.id);
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      if (!done) {
                        const next = [...dissectedParts, part.id];
                        setDissectedParts(next);
                        bakeryAudio.playChime(392);
                        if (next.length >= 3) {
                          unlockCursedArtifact('artifact-porcelain-tooth');
                        }
                      }
                    }}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1.5 tbgm-permanent-white text-white ${
                      done
                        ? 'bg-rose-900/85 border-amber-400'
                        : 'bg-black/50 border-rose-500/40 hover:bg-rose-950/70'
                    }`}
                  >
                    <div className="font-extrabold text-xs">{part.title}</div>
                    <div className="text-[11px] font-semibold text-white/90">
                      {done ? `🩸 ${part.finding}` : '🪡 Chạm để rạch chỉ khám nghiệm...'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 5: 🪞 GƯƠNG CỔ PHẢN CHIẾU THỰC TẠI SONG SONG */}
        {isVisible('blood-mirror') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
                🪞 Gương Cổ Phản Chiếu Thực Tại Song Song
              </h3>
              <button
                type="button"
                onClick={() => {
                  setBloodMirrorActive((v) => !v);
                  bakeryAudio.playChime(330);
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                  bloodMirrorActive
                    ? 'bg-rose-800/90 border-amber-400'
                    : 'bg-amber-900/80 border-amber-400/70'
                }`}
              >
                {bloodMirrorActive ? '🩸 Đang Bật: Gương Máu' : '☕ Đang Bật: Thực Tại Tiệc Trà'}
              </button>
            </div>

            <div
              className={`p-4 rounded-2xl border-2 space-y-2.5 transition-all tbgm-permanent-white text-white ${
                bloodMirrorActive
                  ? 'bg-rose-950/70 border-rose-400/60'
                  : 'bg-black/50 border-amber-500/40'
              }`}
            >
              <div className="text-xs font-extrabold">
                {bloodMirrorActive
                  ? '🪞 TRONG GƯƠNG MÁU: Chạm vào 3 điểm dị thường lộ ra trong gương để thu thập chứng cứ:'
                  : '☕ NGOÀI THỰC TẠI: Bàn tiệc trà chiều ấm áp bình thường. Hãy bấm nút ở góc trên để lật sang Gương Máu!'}
              </div>

              {bloodMirrorActive && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'anom-1', label: '🖼️ Chân dung bị cào rách đôi mắt' },
                    { id: 'anom-2', label: '🗡️ Con dao bạc giấu dưới ván sàn số 4' },
                    { id: 'anom-3', label: '👣 Dấu chân máu dẫn vào trong gương' },
                  ].map((anom) => {
                    const found = foundMirrorAnomalies.includes(anom.id);
                    return (
                      <button
                        key={anom.id}
                        type="button"
                        onClick={() => {
                          if (!found) {
                            const next = [...foundMirrorAnomalies, anom.id];
                            setFoundMirrorAnomalies(next);
                            if (next.length >= 3) {
                              unlockCursedArtifact('artifact-blood-mirror-shard');
                            }
                          }
                        }}
                        className={`p-2.5 rounded-xl border-2 text-xs font-extrabold text-left cursor-pointer tbgm-permanent-white text-white ${
                          found
                            ? 'bg-rose-800/90 border-amber-400'
                            : 'bg-black/55 border-rose-500/40 hover:bg-rose-950/75'
                        }`}
                      >
                        {found ? '✓ Đã chụp ảnh: ' : ''}
                        {anom.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 6: 📼 BĂNG GHI HÌNH VHS TẦNG HẦM 03:33 SÁNG */}
        {isVisible('vhs-tape') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-sky-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                <Video className="w-5 h-5 text-sky-300" />
                <span>📼 Băng Ghi Hình VHS Tầng Hầm 03:33 Sáng</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-950/85 border border-sky-400/60 font-mono-num text-xs font-extrabold tbgm-permanent-white text-white">
                REC ● 03:33:{String(vhsSecond).padStart(2, '0')}
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Tua thước phim giám sát tầng hầm tới đúng giây thứ <strong>13 (03:33:13)</strong> để bắt quả tang bóng đen không mặt đứng sau lưng nghi phạm.
            </p>

            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={vhsSecond}
              onChange={(e) => {
                const sec = Number(e.target.value);
                setVhsSecond(sec);
                if (sec === 13) {
                  unlockCursedArtifact('artifact-vhs-0333');
                }
              }}
              className="w-full accent-sky-400 cursor-pointer"
            />

            <div className="p-4 rounded-2xl bg-black/55 border-2 border-sky-500/45 font-mono-num text-xs space-y-1 tbgm-permanent-white text-white">
              {vhsSecond === 13 ? (
                <div className="font-extrabold space-y-1">
                  <div>👁️ [KHUNG HÌNH 03:33:13 — PHÁT HIỆN THỰC THỂ DỊ THƯỜNG]:</div>
                  <div>
                    Một bóng người cao lêu nghêu không có khuôn mặt đang đặt tay lên vai nghi phạm và trao lọ độc dược Belladonna!
                  </div>
                </div>
              ) : (
                <div className="font-semibold text-sky-100/90">
                  [CAMERA_HẦM_RƯỢU] Hành lang tầng hầm trống trải... Hãy tua tới đúng giây 03:33:13.
                </div>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 7: 🧵 BẢNG GHIM SỢI CHỈ ĐỎ TỘI ÁC */}
        {isVisible('red-string') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
              🧵 Bảng Ghim Sợi Chỉ Đỏ Tội Ác (Red String Mindboard)
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Nối sợi chỉ đỏ giữa Nghi Phạm + Hung Khí + Địa Điểm khớp với toàn bộ bằng chứng thu thập được.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={mindSuspect}
                onChange={(e) => setMindSuspect(Number(e.target.value))}
                className="h-9 px-2.5 rounded-xl border border-amber-500/45 bg-black/65 text-xs font-extrabold tbgm-permanent-white text-white"
              >
                <option value={0}>Nghi phạm: Quản gia</option>
                <option value={1}>Nghi phạm: Nghệ nhân găng nhung</option>
                <option value={2}>Nghi phạm: Kỵ sĩ tuần đêm</option>
              </select>

              <select
                value={mindWeapon}
                onChange={(e) => setMindWeapon(Number(e.target.value))}
                className="h-9 px-2.5 rounded-xl border border-amber-500/45 bg-black/65 text-xs font-extrabold tbgm-permanent-white text-white"
              >
                <option value={0}>Hung khí: Độc dược Belladonna</option>
                <option value={1}>Hung khí: Dây đàn piano</option>
                <option value={2}>Hung khí: Chân nến bạc</option>
              </select>

              <select
                value={mindRoom}
                onChange={(e) => setMindRoom(Number(e.target.value))}
                className="h-9 px-2.5 rounded-xl border border-amber-500/45 bg-black/65 text-xs font-extrabold tbgm-permanent-white text-white"
              >
                <option value={0}>Hiện trường: Ban công</option>
                <option value={1}>Hiện trường: Nhà kính</option>
                <option value={2}>Hiện trường: Hầm rượu 03:33</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                if (mindSuspect === 1 && mindWeapon === 0 && mindRoom === 2) {
                  setMindConnected(true);
                  triggerBadgeProgress({ ritualsCompletedCount: 1 });
                  onRewardHorror({
                    coins: 360,
                    exp: 32,
                    badge: '🧵 Bậc Thầy Chỉ Đỏ',
                    toastText: '🧵 Sợi chỉ đỏ đã khóa chặt chân tướng hung thủ!',
                  });
                } else {
                  triggerHorrorShock(10, 'Sợi chỉ đỏ bị đứt! Mạch suy luận chưa khớp.');
                }
              }}
              className="w-full h-9 rounded-full bg-rose-800/85 hover:bg-rose-700 border-2 border-amber-400/65 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
            >
              {mindConnected ? '✓ Đã Khóa Sơ Đồ Tội Ác' : '🧵 Kéo Sợi Chỉ Đỏ Kết Nối Chứng Cứ'}
            </button>
          </div>
        )}

        {/* KHUNG RIÊNG 8: 🕯️ NGHI THỨC THẮP 5 NGỌN NẾN ĐEN CẦU HỒN */}
        {isVisible('black-candles') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                <Flame className="w-5 h-5 text-amber-300" />
                <span>🕯️ Nghi Thức Thắp 5 Ngọn Nến Đen Cầu Hồn</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setLitCandlesOrder([]);
                  setSeanceComplete(false);
                }}
                className="text-xs font-extrabold underline cursor-pointer tbgm-permanent-white text-amber-200 hover:text-white"
              >
                Thắp lại
              </button>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Thắp 5 ngọn nến đen theo đúng thứ tự ngôi sao ngược: <strong>1 → 3 → 5 → 2 → 4</strong> để triệu hồi lời trăn trối của linh hồn nhân chứng.
            </p>

            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((num) => {
                const isLit = litCandlesOrder.includes(num);
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (isLit) return;
                      const next = [...litCandlesOrder, num];
                      setLitCandlesOrder(next);
                      bakeryAudio.playChime(440 + num * 40);
                      if (next.length === 5) {
                        if (next.join('-') === '1-3-5-2-4') {
                          setSeanceComplete(true);
                          triggerBadgeProgress({ ritualsCompletedCount: 1 });
                          onRewardHorror({
                            coins: 340,
                            exp: 30,
                            badge: '🕯️ Chủ Lễ Cầu Hồn',
                            toastText: '🕯️ Nghi thức 5 Ngọn Nến Đen thành công!',
                          });
                        } else {
                          triggerHorrorShock(
                            12,
                            'Thắp sai thứ tự ngũ giác sao ngược! Ngọn lửa bùng lên màu xanh ma trơi!'
                          );
                          setLitCandlesOrder([]);
                        }
                      }
                    }}
                    className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition-all tbgm-permanent-white text-white ${
                      isLit
                        ? 'bg-amber-800/85 border-amber-400 shadow-xs'
                        : 'bg-black/50 border-amber-500/35 hover:bg-amber-950/65'
                    }`}
                  >
                    <div className="text-2xl">{isLit ? '🕯️🔥' : '🕯️'}</div>
                    <div className="text-xs font-extrabold mt-1">Nến {num}</div>
                  </button>
                );
              })}
            </div>

            {seanceComplete && (
              <div className="p-3 rounded-xl bg-amber-950/75 border-2 border-amber-400/70 text-xs italic font-bold tbgm-permanent-white text-white">
                👻 <strong>Lời chứng từ cõi âm:</strong> “Người cuối cùng bước ra khỏi căn phòng số 13 mang theo chiếc chìa khóa đồng gỉ máu trong túi áo trái...”
              </div>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 9: ⛓️ PHÒNG THẨM VẤN KÍNH MỘT CHIỀU & MÁY ĐO NÓI DỐI */}
        {isVisible('polygraph-room') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-500/45 tbgm-permanent-white text-white shadow-xl">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
              ⛓️ Phòng Thẩm Vấn Kính Một Chiều &amp; Máy Đo Nói Dối
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {suspectCharacters.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setInterrogatedCharIdx(idx);
                    setPolygraphSpike(76 + idx * 14);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                    interrogatedCharIdx === idx
                      ? 'bg-purple-800/90 border-amber-400'
                      : 'bg-black/50 border-purple-500/40 hover:bg-purple-950/70'
                  }`}
                >
                  {c.emoji || '🕵️'} {c.name}
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border-2 border-purple-500/40 space-y-2 tbgm-permanent-white text-white">
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="font-extrabold">
                  Nghi phạm: {suspectCharacters[interrogatedCharIdx]?.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-extrabold border ${
                    polygraphSpike > 125
                      ? 'bg-rose-900/90 border-rose-400'
                      : 'bg-emerald-900/90 border-emerald-400'
                  }`}
                >
                  Máy đo nói dối: {polygraphSpike} BPM{' '}
                  {polygraphSpike > 125 ? '(ĐANG NÓI DỐI!)' : '(Bình ổn)'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { q: 'Lúc 03:33 sáng ngươi ở đâu?', spike: 94 },
                  { q: 'Ai là người giữ lọ độc dược Belladonna?', spike: 148 },
                  { q: 'Vì sao chiếc nhẫn của ngươi dính máu UV?', spike: 162 },
                ].map((item, qIdx) => (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => {
                      setInterrogationQIdx(qIdx);
                      setPolygraphSpike(item.spike);
                      bakeryAudio.playChime(item.spike > 125 ? 260 : 520);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer tbgm-permanent-white text-white ${
                      interrogationQIdx === qIdx
                        ? 'bg-rose-800/90 border-amber-400'
                        : 'bg-black/55 border-purple-500/40 hover:bg-purple-950/70'
                    }`}
                  >
                    💬 Hỏi: “{item.q}”
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 10: 📖 NHẬT KÝ KẺ SÁT NHÂN & HƠ LỬA MỰC TÀNG HÌNH */}
        {isVisible('invisible-diary') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
                📖 Nhật Ký Kẻ Sát Nhân &amp; Hơ Lửa Mực Tàng Hình
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCandleUnderDiary((v) => !v);
                  bakeryAudio.playChime(587.33);
                }}
                className="px-3.5 py-1 rounded-full bg-amber-800/85 hover:bg-amber-700 border-2 border-amber-400/70 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
              >
                {candleUnderDiary ? '🕯️ Đang Hơ Lửa Nến' : '🔥 Đưa Ngọn Nến Hơ Trang Giấy'}
              </button>
            </div>

            <div
              className={`p-4 rounded-2xl border-2 text-xs leading-relaxed transition-all tbgm-permanent-white text-white ${
                candleUnderDiary
                  ? 'bg-amber-950/75 border-amber-400/75 shadow-inner'
                  : 'bg-black/50 border-amber-500/35'
              }`}
            >
              {candleUnderDiary ? (
                <div className="space-y-1 font-extrabold">
                  <div>🔥 [CHỮ MỰC MÁU TÀNG HÌNH HIỆN LÊN KHI GẶP NHIỆT ĐỘ NẾN]:</div>
                  <p className="italic">
                    “Đêm thứ 13... Ta đã đánh tráo chiếc mặt nạ sứ với vị khách thứ 3 trong bữa tiệc. Kẻ đang đứng trong sảnh tiệc không còn là con người nữa — nó không hề có bóng đổ dưới ánh đèn chùm!”
                  </p>
                </div>
              ) : (
                <p className="italic font-semibold text-white/90">
                  [Trang giấy cổ bị xé rách chỉ toàn những vết ố mờ... Hãy bấm &quot;Đưa Ngọn Nến Hơ Trang Giấy&quot; để làm hiện chữ viết bằng mực tàng hình!]
                </p>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 11: ☎️ CUỘC GỌI NỬA ĐÊM & GIẢI MÃ TÍN HIỆU MORSE */}
        {isVisible('midnight-phone') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                <PhoneCall className="w-5 h-5 text-rose-400" />
                <span>☎️ Cuộc Gọi Nửa Đêm (Số: 000-666-3333)</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setPhoneAnswered(true);
                  bakeryAudio.playChime(880);
                }}
                className="px-3 py-1 rounded-full bg-rose-800/85 hover:bg-rose-700 border border-amber-400/60 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
              >
                {phoneAnswered ? 'Đang Nghe Máy...' : '📞 Nhấc Máy Nghe'}
              </button>
            </div>

            {phoneAnswered ? (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-black/50 border-2 border-rose-500/45 font-mono-num text-xs tbgm-permanent-white text-white">
                  <div className="font-semibold">[Tiếng thở khò khè lạnh buốt áp sát ống nghe...]</div>
                  <div className="font-extrabold mt-1">
                    Tín hiệu gõ Morse: ••• --- ••• (Gợi ý: Tín hiệu cầu cứu quốc tế gồm 3 chữ cái)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={morseAnswer}
                    onChange={(e) => setMorseAnswer(e.target.value)}
                    placeholder="Nhập mã Morse giải được (SOS)..."
                    className="flex-1 h-9 px-3 rounded-full border border-amber-500/45 bg-black/65 text-xs font-extrabold uppercase tbgm-permanent-white text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (morseAnswer.trim().toUpperCase() === 'SOS') {
                        onRewardHorror({
                          coins: 310,
                          exp: 26,
                          toastText: '☎️ Đã giải mã cuộc gọi ma lúc nửa đêm!',
                        });
                      } else {
                        triggerHorrorShock(10, 'Đầu dây bên kia cất tiếng cười rợn tóc gáy!');
                      }
                    }}
                    className="h-9 px-4 rounded-full bg-rose-800/85 hover:bg-rose-700 border-2 border-amber-400/60 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
                  >
                    Giải Mã Morse
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
                Chiếc điện thoại bàn cổ điển không cắm dây điện đang tự động đổ chuông inh ỏi... Anh có dám nhấc máy?
              </p>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 12: 🧪 PHÒNG THÍ NGHIỆM ĐỘC DƯỢC & PHÂN TÍCH HUYẾT THANH */}
        {isVisible('poison-lab') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-emerald-500/45 tbgm-permanent-white text-white shadow-xl">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
              🧪 Phòng Thí Nghiệm Độc Dược &amp; Phân Tích Huyết Thanh
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Chọn mẫu vật tại hiện trường và nhỏ thuốc thử hóa học để xác định độc tố cổ ngữ.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <div className="text-xs font-extrabold">1. Mẫu vật thu tại bàn tiệc:</div>
                {[
                  '☕ Tách Trà Bá Tước Đỏ Thẫm',
                  '🍰 Lớp Kem Dâu Trên Đĩa Bạc',
                  '🍷 Cặn Rượu Vang Dưới Đáy Ly',
                ].map((s, idx) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSample(idx)}
                    className={`w-full p-2 rounded-xl border-2 text-left text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white ${
                      selectedSample === idx
                        ? 'bg-emerald-900/85 border-emerald-400'
                        : 'bg-black/50 border-emerald-500/35 hover:bg-emerald-950/70'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <div className="text-xs font-extrabold">2. Thuốc thử huyết thanh:</div>
                {[
                  '💧 Thuốc Thử Bạc Nitrat Cổ Ngữ',
                  '🔮 Tinh Chất Huỳnh Quang Tím',
                  '🔥 Dung Dịch Thủy Ngân Đỏ',
                ].map((r, idx) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedReagent(idx)}
                    className={`w-full p-2 rounded-xl border-2 text-left text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white ${
                      selectedReagent === idx
                        ? 'bg-purple-900/85 border-purple-400'
                        : 'bg-black/50 border-purple-500/35 hover:bg-purple-950/70'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (selectedSample === 0 && selectedReagent === 1) {
                  setToxResult(
                    '🧪 KẾT QUẢ DƯƠNG TÍNH: Dung dịch chuyển sang màu tím khói! Xác nhận độc tố BELLADONNA HUYẾT NGUYỆT được pha trong tách Trà Bá Tước!'
                  );
                  unlockCursedArtifact('artifact-belladonna-vial');
                } else {
                  setToxResult(
                    '⚗️ Phản ứng trung tính... Hãy thử nhỏ "Tinh Chất Huỳnh Quang Tím" vào "Tách Trà Bá Tước Đỏ Thẫm".'
                  );
                }
              }}
              className="w-full h-9 rounded-full bg-emerald-900/85 hover:bg-emerald-800 border-2 border-emerald-400/70 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
            >
              🧪 Tiến Hành Phản Ứng Phân Tích Độc Tố
            </button>

            {toxResult && (
              <div className="p-3 rounded-xl bg-emerald-950/75 border-2 border-emerald-400/60 text-xs font-extrabold tbgm-permanent-white text-white">
                {toxResult}
              </div>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 13: 🚪 HÀNH LANG VÔ TẬN & CĂN PHÒNG SỐ 13 */}
        {isVisible('corridor-13') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
                🚪 Hành Lang Vô Tận &amp; Căn Phòng Số 13
              </h3>
              <span className="px-3 py-0.5 rounded-full bg-rose-950/85 border border-rose-400/60 text-xs font-extrabold tbgm-permanent-white text-white">
                Tầng Hành Lang: {corridorStage}/3
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Vượt qua 3 tầng hành lang khóa kín để thoát khỏi vòng lặp thời gian lúc 03:33 sáng.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  doorNum: 11,
                  clue: 'Cánh cửa rỉ nước đỏ và có tiếng móng tay cào liên hồi từ bên trong.',
                  safeOnStage: 2,
                },
                {
                  doorNum: 12,
                  clue: 'Cánh cửa khắc biểu tượng Đồng Hồ Ngược dừng ở 03:33.',
                  safeOnStage: 1,
                },
                {
                  doorNum: 13,
                  clue: 'Cánh cửa khóa bằng ổ đồng cổ yêu cầu mật mã ánh nến.',
                  safeOnStage: 3,
                },
              ].map((door) => (
                <button
                  key={door.doorNum}
                  type="button"
                  onClick={() => {
                    if (door.safeOnStage === corridorStage) {
                      if (corridorStage >= 3) {
                        setEscapedRoom13(true);
                        unlockCursedArtifact('artifact-room13-key');
                      } else {
                        setCorridorStage((s) => s + 1);
                        bakeryAudio.playChime(659.25);
                        pushToast(
                          `🚪 Đã mở đúng cửa an toàn! Tiến vào tầng hành lang ${corridorStage + 1}/3...`,
                          'sparkle'
                        );
                      }
                    } else {
                      triggerHorrorShock(
                        12,
                        `Cửa số ${door.doorNum} dẫn thẳng vào ổ phục kích của Ác Linh Bóng Đêm!`
                      );
                      setCorridorStage(1);
                    }
                  }}
                  className="p-3.5 rounded-2xl bg-black/50 hover:bg-rose-950/75 border-2 border-amber-500/40 text-left space-y-1 cursor-pointer transition-all tbgm-permanent-white text-white"
                >
                  <div className="font-display font-bold text-sm tbgm-permanent-white text-white">
                    🚪 Cửa Phòng Số {door.doorNum}
                  </div>
                  <p className="text-[11px] font-semibold text-white/90">{door.clue}</p>
                  <div className="text-[10px] font-extrabold pt-1 text-amber-200">
                    {corridorStage === 1
                      ? '👉 Gợi ý Tầng 1: Chọn Phòng 12'
                      : corridorStage === 2
                        ? '👉 Gợi ý Tầng 2: Chọn Phòng 11'
                        : '👉 Gợi ý Tầng 3: Mở Phòng Số 13!'}
                  </div>
                </button>
              ))}
            </div>

            {escapedRoom13 && (
              <div className="p-3 rounded-2xl bg-emerald-950/75 border-2 border-emerald-400/60 text-xs font-extrabold tbgm-permanent-white text-white">
                🗝️ Chúc mừng Chủ Tiệm! Anh đã phá vỡ vòng lặp Hành Lang Vô Tận và đoạt được Chìa Khóa Đồng Phòng Số 13!
              </div>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 14: 🎭 ĐÊM TIỆC MẶT NẠ — TRUY TÌM KẺ GIẢ MẠO (DOPPELGÄNGER) */}
        {isVisible('masquerade-doppelganger') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-500/45 tbgm-permanent-white text-white shadow-xl">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
              🎭 Đêm Tiệc Mặt Nạ — Truy Tìm Thực Thể Nhân Bản (Doppelgänger)
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Soi 4 vị khách dự tiệc đêm nay và chỉ mặt kẻ đã bị Thực Thể Nhân Bản thay thế.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {suspectCharacters.map((guest, idx) => {
                const isAnomaly = idx === 2;
                const active = inspectedGuestIdx === idx;
                return (
                  <button
                    key={guest.id}
                    type="button"
                    onClick={() => setInspectedGuestIdx(idx)}
                    className={`p-2.5 rounded-2xl border-2 text-left text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white ${
                      active
                        ? 'bg-rose-900/85 border-amber-400'
                        : 'bg-black/50 border-rose-500/35 hover:bg-rose-950/70'
                    }`}
                  >
                    <div>
                      {guest.emoji || '🎭'} Vị khách {idx + 1}: {guest.name}
                    </div>
                    <div className="text-[10px] font-semibold mt-0.5 text-white/85">
                      {isAnomaly
                        ? '⚠️ Bóng đổ ngược chiều nến · Không chớp mắt · Nhiệt độ 0°C'
                        : '✓ Có nhịp thở · Bóng đổ bình thường · Nhiệt độ 36.8°C'}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                if (inspectedGuestIdx === 2) {
                  setDoppelgangerUnmasked(true);
                  unlockCursedArtifact('artifact-doppelganger-mask');
                } else {
                  triggerHorrorShock(
                    12,
                    'Chỉ nhầm người thật! Thực thể Doppelgänger đang mỉm cười sau lớp mặt nạ sứ!'
                  );
                }
              }}
              className="w-full h-9 rounded-full bg-rose-800/85 hover:bg-rose-700 border-2 border-amber-400/65 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer"
            >
              {doppelgangerUnmasked
                ? '✓ Đã Lột Mặt Nạ Thực Thể Doppelgänger!'
                : '🎭 Vạch Trần Kẻ Giả Mạo Đang Chọn'}
            </button>
          </div>
        )}

        {/* KHUNG RIÊNG 15: 🪦 AI KIẾN TẠO HỒ SƠ KỲ ÁN KINH DỊ */}
        {isVisible('ai-cold-case') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-amber-300" />
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-white text-white">
                🪦 AI Kiến Tạo Hồ Sơ Kỳ Án (AI Cold Case Generator)
              </h3>
            </div>
            <p className="text-xs font-semibold leading-relaxed tbgm-permanent-white text-white/90">
              AI lấy chính dàn nhân vật Chatbot của anh làm nghi phạm để dệt nên hồ sơ án mạng Gothic văn phong hoa mỹ, rùng rợn kèm 3 manh mối suy luận và cú twist lạnh sống lưng.
            </p>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Án mạng đêm Huyết Nguyệt tại Hầm Rượu Lâu Đài Kẹo Đen',
                  'Bữa tiệc trà độc dược Belladonna lúc 03:33 sáng',
                  'Xưởng khâu búp bê sứ biết khóc máu trong đêm mưa',
                  'Kẻ nhân bản không bóng đổ trong Đêm Vũ Hội Mặt Nạ',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAiCaseTheme(preset)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer text-left tbgm-permanent-white text-white ${
                      aiCaseTheme === preset
                        ? 'bg-rose-800/90 border-amber-400'
                        : 'bg-black/50 border-amber-500/35 hover:bg-rose-950/70'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={aiCaseTheme}
                onChange={(e) => setAiCaseTheme(e.target.value)}
                placeholder="Nhập chủ đề kỳ án kinh dị của anh..."
                className="w-full h-9 px-3.5 rounded-2xl border border-amber-500/45 bg-black/65 text-xs font-bold tbgm-permanent-white text-white"
              />
              <textarea
                value={aiCaseCustomHint}
                onChange={(e) => setAiCaseCustomHint(e.target.value)}
                rows={2}
                placeholder="Tình tiết rùng rợn muốn cài thêm (tùy chọn)..."
                className="w-full rounded-2xl border border-amber-500/45 bg-black/65 p-2.5 text-xs font-semibold tbgm-permanent-white text-white"
              />
            </div>

            <button
              type="button"
              disabled={isGeneratingAiCase}
              onClick={() => void handleGenerateAiColdCase()}
              className="w-full h-10 rounded-full bg-rose-800/90 hover:bg-rose-700 border-2 border-amber-400/75 tbgm-permanent-white text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-60"
            >
              {isGeneratingAiCase ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI đang dựng hiện trường &amp; hồ sơ tử thi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>🪦 Khởi Tạo Hồ Sơ Kỳ Án Kinh Dị Mới</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* KHUNG RIÊNG 16: 👁️ HIỆU ỨNG THỊ GIÁC TÂM LINH & ÁNH MẮT BÓNG ĐÊM */}
        {isVisible('spiritual-vision') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-500/45 tbgm-permanent-white text-white shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                {horrorGlitchEnabled ? <Eye className="w-5 h-5 text-rose-400" /> : <EyeOff className="w-5 h-5" />}
                <span>👁️ Hiệu Ứng Thị Giác Tâm Linh &amp; Ánh Mắt Bóng Đêm</span>
              </h3>
              <button
                type="button"
                onClick={() => setHorrorGlitchEnabled((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-white text-white ${
                  horrorGlitchEnabled
                    ? 'bg-rose-800/85 border-amber-400'
                    : 'bg-black/55 border-stone-500/60'
                }`}
              >
                {horrorGlitchEnabled ? 'Đang BẬT Thị Giác Tâm Linh' : 'Đang TẮT'}
              </button>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
              Điều khiển hiện tượng dấu tay máu thoáng qua màn hình và ánh mắt bí ẩn dõi theo từ bóng tối khi độ tỉnh táo giảm thấp.
            </p>

            <div className="p-3.5 rounded-2xl bg-black/50 border-2 border-purple-500/40 space-y-2 tbgm-permanent-white text-white">
              <div className="text-xs font-extrabold">
                👁️ Trạng thái hiện tại:{' '}
                {horrorGlitchEnabled
                  ? 'Ánh mắt trong bóng tối đang âm thầm dõi theo mọi suy luận của anh...'
                  : 'Đã phong ấn các ảo giác thị giác tâm linh.'}
              </div>
              <div className="flex flex-wrap gap-2">
                {(['subtle', 'intense'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setShadowWatcherMode(mode)}
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold border cursor-pointer tbgm-permanent-white text-white ${
                      shadowWatcherMode === mode
                        ? 'bg-purple-800/90 border-amber-400'
                        : 'bg-black/55 border-purple-500/40 hover:bg-purple-950/70'
                    }`}
                  >
                    {mode === 'subtle' ? '🕯️ Mức độ: Rùng rợn tinh tế' : '🩸 Mức độ: Ám ảnh cao độ'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setShowBloodHandprint(true);
                    bakeryAudio.playHorrorSampleOnce('heartbeat');
                    window.setTimeout(() => setShowBloodHandprint(false), 2000);
                  }}
                  className="px-3 py-1 rounded-xl text-xs font-extrabold bg-rose-800/85 hover:bg-rose-700 border border-rose-400/70 cursor-pointer tbgm-permanent-white text-white"
                >
                  🖐️ Thử Triệu Hồi Ảo Giác Dấu Tay Máu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 17: 🗝️ TỦ TRƯNG BÀY TANG VẬT BỊ NGUYỀN RỦA */}
        {isVisible('cursed-vault') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-white text-white">
                  <Key className="w-5 h-5 text-amber-300" />
                  <span>
                    🗝️ Tủ Trưng Bày Tang Vật Bị Nguyền Rủa ({unlockedArtifacts.length}/
                    {CURSED_ARTIFACTS.length})
                  </span>
                </h3>
                <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
                  Mỗi khung tính năng điều tra kinh dị anh giải mã thành công sẽ phong ấn 1 tang vật cấm vào tủ sưu tầm này.
                </p>
              </div>
              {unlockedArtifacts.length < CURSED_ARTIFACTS.length && (
                <button
                  type="button"
                  onClick={() => {
                    const allIds = CURSED_ARTIFACTS.map((a) => a.id);
                    setUnlockedArtifacts(allIds);
                    onRewardHorror({
                      coins: 520,
                      exp: 50,
                      badge: '🗝️ Chủ Nhân Tủ Tang Vật Cấm',
                      toastText: '🗝️ Đã mở khóa trọn bộ 8 Tang Vật Bị Nguyền Rủa!',
                    });
                  }}
                  className="h-9 px-4 rounded-full bg-amber-800/85 hover:bg-amber-700 border-2 border-amber-400/75 tbgm-permanent-white text-white text-xs font-extrabold cursor-pointer shrink-0"
                >
                  🔓 Mở Khóa Nhanh Cả 8 Tang Vật Cho Chủ Tiệm
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CURSED_ARTIFACTS.map((art) => {
                const isUnlocked = unlockedArtifacts.includes(art.id);
                return (
                  <div
                    key={art.id}
                    className={`p-3.5 rounded-2xl border-2 space-y-1.5 transition-all tbgm-permanent-white text-white ${
                      isUnlocked
                        ? 'bg-amber-950/75 border-amber-400/70 shadow-xs'
                        : 'bg-black/50 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-2xl">{isUnlocked ? art.icon : '🔒'}</span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-950/85 border border-rose-400/50">
                        {art.featureSource}
                      </span>
                    </div>
                    <div className="font-display font-bold text-xs sm:text-sm">{art.name}</div>
                    <p className="text-[11px] font-semibold leading-relaxed text-white/90">
                      {isUnlocked
                        ? art.lore
                        : 'Hoàn thành nhiệm vụ tương ứng hoặc bấm mở khóa nhanh để xem hồ sơ tang vật cấm.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* KHO 56 HIỆU ỨNG HOẠT ẢNH RÙNG RỢN & TỦ LƯU TRỮ HUY HIỆU KINH DỊ      */}
      {/* ==================================================================== */}
      {selectedFeatureFilter !== 'horror-effects' && (
        <div className="tbgm-perf-section">
          <Suspense fallback={null}>
            <HorrorEffectsStudioPanel
              onEffectActivated={(ef, unlockedBadge) => {
                if (unlockedBadge) {
                  pushToast(
                    `🏅 Mở khóa Huy Hiệu Kinh Dị mới: ${unlockedBadge} (từ ${ef.name})!`,
                    'sparkle'
                  );
                }
              }}
            />
          </Suspense>
        </div>
      )}

      {selectedFeatureFilter !== 'horror-badges' && (
        <div className="tbgm-perf-section">
          <Suspense fallback={null}>
            <HorrorBadgeCabinetPanel
              solvedCasesCount={solvedCases.length}
              artifactsCount={unlockedArtifacts.length}
              onBadgeCollected={(badge) =>
                pushToast(
                  `🏅 Đã cất giữ Huy Hiệu "${badge.emoji} ${badge.title}" vào Tủ Huy Hiệu Kinh Dị!`,
                  'sparkle'
                )
              }
            />
          </Suspense>
        </div>
      )}

      {/* SCARLET KINGDOM GATEWAY CARD (KHI CHƯA MỞ TRỰC TIẾP) */}
      {selectedFeatureFilter !== 'scarlet-kingdom' && (
        <div className="tbgm-scarlet-outer-card-bg rounded-3xl border-2 border-rose-500/65 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl text-white tbgm-permanent-white">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
              🩸 HỆ THỐNG ĐẠI SẢNH KINH DỊ MỚI
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              SCARLET KINGDOM — Bộ Sưu Tập 120 Minigame Kinh Dị · Bí Ẩn · Siêu Nhiên
            </h3>
            <p className="text-xs text-rose-100/80">
              12 Khu Vực Chủ Đề · 10 Cơ Chế Chơi Riêng Biệt · Đối Thoại Thực Thể AI · 135 Huy Hiệu & 360 Kết Cục.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedFeatureFilter('scarlet-kingdom')}
            className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-rose-950/50"
          >
            Mở Scarlet Kingdom (120 Game)
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 12 MINIGAME GÓC KINH DỊ / TRINH THÁM (LUÔN HIỂN THỊ KHI CHƯA LỌC RIÊNG) */}
      {/* ==================================================================== */}
      {selectedFeatureFilter !== 'horror-minigames' && (
        <div className="tbgm-perf-section">
          <Suspense fallback={null}>
            <HorrorMinigamesPanel onRewardHorror={handleMinigameReward} />
          </Suspense>
        </div>
      )}

      {/* ==================================================================== */}
      {/* KHO Ô KHUNG Ý TƯỞNG & ĐỀ XUẤT KỲ ÁN KINH DỊ · MA ÁM · CREEPY-CUTE */}
      {/* ==================================================================== */}
      {(() => {
        const classicCount = HORROR_DETECTIVE_IDEAS.filter(
          (item) => (item.group || 'classic') === 'classic'
        ).length;
        const hauntedCount = HORROR_DETECTIVE_IDEAS.filter(
          (item) => item.group === 'haunted-0333'
        ).length;
        const creepyCuteCount = HORROR_DETECTIVE_IDEAS.filter(
          (item) => item.group === 'creepy-cute'
        ).length;
        const filteredHorrorIdeas =
          horrorIdeasGroupFilter === 'all'
            ? HORROR_DETECTIVE_IDEAS
            : HORROR_DETECTIVE_IDEAS.filter(
                (item) => (item.group || 'classic') === horrorIdeasGroupFilter
              );
        const visibleHorrorIdeas =
          showAllHorrorIdeas || horrorIdeasGroupFilter !== 'all'
            ? filteredHorrorIdeas
            : filteredHorrorIdeas.slice(0, 12);

        return (
          <div className="space-y-4 pt-2 tbgm-perf-section">
            <div className="bakery-card rounded-3xl p-5 border-2 border-amber-500/45 tbgm-permanent-white text-white space-y-2.5 shadow-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-950/85 border border-amber-500/50 text-xs font-extrabold tbgm-permanent-white text-white">
                <span>🕯️ {HORROR_DETECTIVE_IDEAS.length} Ô KHUNG Ý TƯỞNG &amp; ĐỀ XUẤT KỲ ÁN KINH DỊ MỚI</span>
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl tbgm-permanent-white text-white">
                🩸 Bộ Sưu Tập {HORROR_DETECTIVE_IDEAS.length} Ý Tưởng Cốt Truyện Kinh Dị, Trinh Thám &amp; Tâm Linh
              </h3>
              <p className="text-xs font-semibold tbgm-permanent-white text-white/90">
                Chạm vào bất kỳ ô nào bên dưới để nạp thẳng vào AI Kiến Tạo Hồ Sơ Kỳ Án hoặc sao chép sang Nhật Ký Chủ Tiệm.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  { id: 'all' as const, label: `🌟 Tất Cả (${HORROR_DETECTIVE_IDEAS.length})` },
                  { id: 'classic' as const, label: `🩸 ${classicCount} Kỳ Án Cổ Điển` },
                  { id: 'haunted-0333' as const, label: `🕯️ ${hauntedCount} Kinh Dị & Ma Ám 03:33` },
                  { id: 'creepy-cute' as const, label: `🖤 ${creepyCuteCount} Ngọt Ngào Ma Mị (Creepy-Cute)` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHorrorIdeasGroupFilter(tab.id)}
                    className={`h-8 px-3.5 rounded-full text-xs font-extrabold cursor-pointer border transition-colors tbgm-permanent-white text-white ${
                      horrorIdeasGroupFilter === tab.id
                        ? 'bg-rose-800 border-amber-400 shadow-xs'
                        : 'bg-black/55 border-amber-500/40 hover:bg-rose-950/75'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {visibleHorrorIdeas.map((idea) => (
                <div
                  key={idea.id}
                  className="bakery-card tbgm-perf-grid-card rounded-3xl p-5 border-2 border-amber-500/40 tbgm-permanent-white text-white flex flex-col justify-between gap-3 shadow-xl"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-2xl bg-black/55 border-2 border-amber-500/45 flex items-center justify-center text-xl shrink-0">
                        {idea.icon}
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-950/85 border border-purple-400/50 text-[10px] font-extrabold text-right tbgm-permanent-white text-white">
                        {idea.atmosphereTag}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-sm sm:text-base leading-snug tbgm-permanent-white text-white">
                      {idea.title}
                    </h4>

                    <div className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-amber-950/70 border border-amber-500/45 tbgm-permanent-white text-white">
                      📍 Hiện trường: {idea.setting}
                    </div>

                    <p className="text-xs font-semibold leading-relaxed tbgm-permanent-white text-white/95">
                      {idea.prompt}
                    </p>

                    <div className="p-2.5 rounded-2xl bg-black/50 border border-rose-500/45 text-[11px] font-bold leading-relaxed tbgm-permanent-white text-white">
                      🔍 <strong className="text-amber-200">Manh mối:</strong> {idea.clueHook}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-amber-500/30 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAiCaseTheme(idea.title);
                        setAiCaseCustomHint(`${idea.prompt} — Manh mối: ${idea.clueHook}`);
                        setSelectedFeatureFilter('ai-cold-case');
                        triggerBadgeProgress({ ideasExploredCount: 1 });
                        bakeryAudio.playChime(587.33);
                        pushToast(
                          `🪦 Đã nạp ý tưởng "${idea.title}" vào khung AI Kiến Tạo Hồ Sơ Kỳ Án!`,
                          'sparkle'
                        );
                      }}
                      className="w-full h-9 px-3 rounded-full bg-rose-800/85 hover:bg-rose-700 border-2 border-amber-400/65 text-xs font-extrabold cursor-pointer tbgm-permanent-white text-white"
                    >
                      🪦 Nạp Vào Khung AI Tạo Kỳ Án
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const fullText = `${idea.title}\nBối cảnh: ${idea.setting}\nCốt truyện: ${idea.prompt}\nManh mối: ${idea.clueHook}`;
                        void navigator.clipboard?.writeText(fullText);
                        triggerBadgeProgress({ ideasExploredCount: 1 });
                        pushToast(
                          `📖 Đã sao chép cốt truyện "${idea.title}" để anh dán vào Nhật Ký hoặc AI!`,
                          'sparkle'
                        );
                      }}
                      className="w-full h-8 px-3 rounded-full bg-black/55 hover:bg-rose-950/75 border border-amber-500/45 text-[11px] font-extrabold cursor-pointer tbgm-permanent-white text-white inline-flex items-center justify-center gap-1"
                    >
                      <span>📋 Sao Chép Cốt Truyện Kinh Dị</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredHorrorIdeas.length > visibleHorrorIdeas.length && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllHorrorIdeas(true)}
                  className="h-10 px-6 rounded-full bg-rose-900/90 hover:bg-rose-800 border-2 border-amber-400/80 text-xs sm:text-sm font-extrabold cursor-pointer tbgm-permanent-white text-white shadow-lg"
                >
                  🕯️ Xem toàn bộ {filteredHorrorIdeas.length} ô khung ý tưởng kỳ án (+
                  {filteredHorrorIdeas.length - visibleHorrorIdeas.length} ô còn lại)
                </button>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};

