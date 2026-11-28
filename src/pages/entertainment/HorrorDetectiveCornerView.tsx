import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Eye,
  EyeOff,
  Flame,
  Key,
  Loader2,
  PhoneCall,
  Radio,
  Skull,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { MYSTERY_CASES } from '../../data/entertainmentData';
import { HORROR_DETECTIVE_IDEAS } from '../../data/horrorIdeasData';
import { bakeryAudio } from '../../utils/helpers';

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
    title: 'Chương 4: Bữa Tiệc Trà Của 4 Con Búp Bê Khâu Miệng',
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

const HORROR_VAULT_STORAGE_KEY = 'tbgm_horror_cursed_artifacts_v1';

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
  | 'dual-ending';

const STANDALONE_FEATURE_CARDS: Array<{
  id: Exclude<StandaloneFeatureId, 'all'>;
  icon: string;
  title: string;
}> = [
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
  { id: 'dual-ending', icon: '🩸', title: 'Hồ Sơ Kỳ Án & Kết Cục Đa Nhánh: Công Lý Hoặc Đồng Lõa' },
];

export const HorrorDetectiveCornerView: React.FC<HorrorDetectiveCornerViewProps> = ({
  HeaderBar,
  solvedCases,
  onMarkCaseSolved,
  onRewardHorror,
}) => {
  const { characters, settings, updateSettings, pushToast } = useBakery();

  // Filter: 'all' shows all 18 separate frames individually; or pick 1 frame to focus
  const [selectedFeatureFilter, setSelectedFeatureFilter] =
    useState<StandaloneFeatureId>('all');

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

  const unlockCursedArtifact = (artifactId: string) => {
    if (unlockedArtifacts.includes(artifactId)) return;
    const found = CURSED_ARTIFACTS.find((a) => a.id === artifactId);
    setUnlockedArtifacts((prev) => [...prev, artifactId]);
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

  // 🩸 HỒ SƠ KỲ ÁN & KẾT CỤC ĐA NHÁNH + 🪦 AI COLD CASE GENERATOR
  const [casesList, setCasesList] = useState<PlayableHorrorCase[]>(BUILTIN_HORROR_CASES);
  const [activeCaseIdx, setActiveCaseIdx] = useState<number>(0);
  const [caseFeedback, setCaseFeedback] = useState<string>('');
  const [solvedCurrentCase, setSolvedCurrentCase] = useState<boolean>(false);
  const [endingChoice, setEndingChoice] = useState<'none' | 'justice' | 'accomplice'>('none');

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

  const currentCase = casesList[activeCaseIdx % casesList.length] || casesList[0];

  const handleSelectCaseAnswer = (optIdx: number) => {
    if (optIdx === currentCase.correctIndex) {
      setSolvedCurrentCase(true);
      setEndingChoice('none');
      onMarkCaseSolved(currentCase.id);
      const res = onRewardHorror({
        coins: 480,
        exp: 45,
        badge: '🕯️ Thám Tử Huyết Nguyệt',
        toastText: '🔍 Phá giải chính xác chân tướng kỳ án!',
      });
      setCaseFeedback(
        `🩸 CHÍNH XÁC! ${currentCase.twistReveal || ''} (+${res.dreamTotal} Dream, +${res.candyTotal} Candy, +${res.starTotal} Star)`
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

      setCasesList((prev) => [...prev, newCase]);
      setActiveCaseIdx(casesList.length);
      setSolvedCurrentCase(false);
      setEndingChoice('none');
      setCaseFeedback('');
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

  return (
    <div
      className={`space-y-6 pb-16 relative transition-all tbgm-permanent-black text-black ${
        horrorGlitchEnabled && sanity < 55
          ? 'ring-4 ring-rose-500/70 rounded-[32px] p-2'
          : ''
      }`}
    >
      {HeaderBar}

      {showBloodHandprint && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-rose-500/25 flex items-center justify-center p-4"
        >
          <div className="p-6 rounded-3xl bg-white border-2 border-rose-500 tbgm-permanent-black text-black text-center space-y-2 shadow-2xl max-w-sm">
            <div className="text-4xl">🩸🖐️🕯️</div>
            <div className="font-display font-bold text-base">
              CẢNH BÁO TÂM LINH: NHỊP TIM TĂNG VỌT ({bpm} BPM)
            </div>
            <p className="text-xs font-semibold">
              “Đừng đoán mò nữa... Kẻ thủ ác đang đứng ngay phía sau tấm gương của anh đấy.”
            </p>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* THANH ĐIỀU KHIỂN CHUNG & CHỌN KHUNG RIÊNG LẺ (18 Ô KHUNG ĐỘC LẬP)    */}
      {/* ==================================================================== */}
      <div className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-rose-300 bg-rose-50/95 tbgm-permanent-black text-black shadow-md space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-rose-200 border border-rose-400 text-xs font-extrabold tbgm-permanent-black text-black">
                🕯️ 18 Ô Khung Tính Năng Kinh Dị &amp; Trinh Thám Riêng Lẻ
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-200 border border-amber-400 text-xs font-extrabold tbgm-permanent-black text-black">
                🗝️ Đã mở khóa tang vật: {unlockedArtifacts.length}/{CURSED_ARTIFACTS.length}
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
              Mỗi tính năng có một ô khung độc lập riêng biệt bên dưới — chữ màu đen sắc nét, không gộp chung và không đánh số rối mắt.
            </p>
          </div>

          {/* Quick Ambient Horror Audio Toggle synced with Settings */}
          <div className="flex flex-wrap items-center gap-2">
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
              className={`h-10 px-4 rounded-full text-xs font-extrabold border-2 inline-flex items-center gap-1.5 cursor-pointer tbgm-permanent-black text-black shadow-2xs ${
                settings.ambientHorrorAudioEnabled
                  ? 'bg-rose-300 border-rose-600'
                  : 'bg-white border-rose-300 hover:bg-rose-100'
              }`}
            >
              {settings.ambientHorrorAudioEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
              <span>
                Âm Thanh Rùng Rợn Nền: {settings.ambientHorrorAudioEnabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => bakeryAudio.playHorrorSampleOnce('creak')}
              className="h-10 px-3.5 rounded-full bg-amber-200 hover:bg-amber-300 border-2 border-amber-400 text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black"
              title="Nghe thử tiếng sàn gỗ cót két"
            >
              🪵 Sàn Cót Két
            </button>

            <button
              type="button"
              onClick={() => bakeryAudio.playHorrorSampleOnce('wind')}
              className="h-10 px-3.5 rounded-full bg-purple-200 hover:bg-purple-300 border-2 border-purple-400 text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black"
              title="Nghe thử tiếng gió đêm hú"
            >
              🌬️ Gió Đêm Hú
            </button>
          </div>
        </div>

        {/* Filter pills: Show All 18 Standalone Frames OR Focus 1 Standalone Frame */}
        <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap tbgm-no-scrollbar pt-2 border-t border-rose-300/70">
          <button
            type="button"
            onClick={() => setSelectedFeatureFilter('all')}
            className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
              selectedFeatureFilter === 'all'
                ? 'bg-rose-300 border-rose-600 shadow-2xs'
                : 'bg-white border-rose-200 hover:bg-rose-50'
            }`}
          >
            ✨ Hiện Tất Cả 18 Ô Khung Riêng Lẻ
          </button>
          {STANDALONE_FEATURE_CARDS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFeatureFilter(f.id)}
              className={`shrink-0 h-9 px-3.5 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
                selectedFeatureFilter === f.id
                  ? 'bg-rose-300 border-rose-600 shadow-2xs'
                  : 'bg-white border-rose-200 hover:bg-rose-50'
              }`}
            >
              {f.icon} {f.title}
            </button>
          ))}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* LƯỚI 18 Ô KHUNG TÍNH NĂNG ĐỘC LẬP RIÊNG LẺ (MỖI TÍNH NĂNG 1 KHUNG)   */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* KHUNG RIÊNG 1: 🔦 ĐÈN PIN TIA UV SOI VẾT MÁU HUỲNH QUANG */}
        {isVisible('uv-flashlight') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
                🔦 Đèn Pin Tia UV Soi Vết Máu Huỳnh Quang
              </h3>
              <button
                type="button"
                onClick={() => setUvEnabled((v) => !v)}
                className="px-3 py-1 rounded-full text-xs font-extrabold bg-purple-200 border border-purple-400 tbgm-permanent-black text-black cursor-pointer"
              >
                {uvEnabled ? 'Tắt Đèn UV' : 'Bật Đèn UV'}
              </button>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
              className="relative h-44 rounded-2xl bg-purple-100 border-2 border-purple-400 overflow-hidden cursor-crosshair select-none flex items-center justify-center p-4"
              style={{
                backgroundImage: uvEnabled
                  ? `radial-gradient(circle 110px at ${uvPos.x}% ${uvPos.y}%, rgba(232, 121, 249, 0.58) 0%, rgba(243, 232, 255, 0.94) 100%)`
                  : undefined,
              }}
            >
              <div
                className="text-center space-y-2 transition-opacity tbgm-permanent-black text-black"
                style={{ opacity: uvEnabled ? 1 : 0.14 }}
              >
                <div className="text-xs font-mono-num font-extrabold tracking-wide">
                  🖐️ [DẤU VÂN TAY CHÁY XÉM] · “ĐỪNG TIN NGƯỜI PHA TRÀ”
                </div>
                <div className="text-xl sm:text-2xl font-mono-num font-extrabold px-4 py-1.5 rounded-2xl bg-fuchsia-200 border-2 border-fuchsia-500 inline-block">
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
                className="flex-1 h-9 px-3 rounded-full border border-purple-300 bg-white/95 text-xs font-mono-num font-extrabold tbgm-permanent-black text-black"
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
                className="h-9 px-4 rounded-full bg-purple-200 hover:bg-purple-300 border-2 border-purple-400 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
              >
                {uvSolved ? '✓ Đã Mở Hầm' : 'Giải Mã UV'}
              </button>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 2: 📻 MÁY THU THANH TẦN SỐ ÂM GIỚI */}
        {isVisible('evp-radio') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                <Radio className="w-5 h-5" />
                <span>📻 Máy Thu Thanh Tần Số Âm Giới (EVP Spirit Box)</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-200 border border-amber-400 font-mono-num text-xs font-extrabold tbgm-permanent-black text-black">
                {evpFreq.toFixed(1)} MHz
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
              className="w-full accent-rose-600 cursor-pointer"
            />

            <div className="p-3.5 rounded-2xl bg-amber-50/95 border-2 border-amber-400 font-mono-num text-xs leading-relaxed tbgm-permanent-black text-black">
              {Math.abs(evpFreq - 66.6) < 0.25 ? (
                <div className="space-y-1 font-extrabold">
                  <div>⚡ [TÍN HIỆU EVP 66.6 MHz ĐÃ KHÓA]:</div>
                  <div>
                    “...Kẻ đã khóa cửa hầm không phải khách lạ... Hãy nhìn dưới gấu áo choàng của người giữ chìa khóa...”
                  </div>
                </div>
              ) : (
                <div className="font-semibold">
                  [Krrr... xè... nhiễu sóng trắng... Hãy kéo thanh trượt về đúng 66.6 MHz...]
                </div>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 3: 🫀 ĐỒNG HỒ NHỊP TIM & THANH TỈNH TÁO (SANITY METER) */}
        {isVisible('heartbeat-sanity') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                <Activity className="w-5 h-5" />
                <span>🫀 Đồng Hồ Nhịp Tim &amp; Thanh Tỉnh Táo</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-200 border border-rose-400 font-mono-num text-xs font-extrabold tbgm-permanent-black text-black">
                {bpm} BPM · Tỉnh táo {sanity}%
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
              Theo dõi nhịp đập tim và độ tỉnh táo của Chủ Tiệm khi khám phá hiện trường đêm khuya. Khi suy luận sai, nhịp tim sẽ tăng vọt.
            </p>

            <div className="p-3.5 rounded-2xl bg-rose-50/95 border-2 border-rose-300 space-y-2 tbgm-permanent-black text-black">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span>🫀 Nhịp tim hiện tại: {bpm} BPM</span>
                <span>🧠 Độ tỉnh táo tinh thần: {sanity}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-white border border-rose-300 overflow-hidden">
                <div
                  className="h-full bg-rose-400 transition-all"
                  style={{ width: `${Math.max(5, Math.min(100, sanity))}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRestoreSanity}
                className="h-9 px-4 rounded-full bg-emerald-200 hover:bg-emerald-300 border-2 border-emerald-400 text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black"
              >
                🍵 Thưởng Trà Bạc Hà Hồi 100% Tỉnh Táo
              </button>
              <button
                type="button"
                onClick={() => {
                  bakeryAudio.playHorrorSampleOnce('heartbeat');
                  triggerHorrorShock(10, 'Tiếng bước chân lạnh buốt vang lên ngay sau lưng!');
                }}
                className="h-9 px-4 rounded-full bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black"
              >
                🫀 Thử Cảm Giác Giật Mình Tăng Nhịp Tim
              </button>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 4: 🪡 BÀN GIẢI PHẪU BÚP BÊ SỨ & BÁNH TART ĐỎ */}
        {isVisible('doll-autopsy') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
              🪡 Bàn Giải Phẫu Búp Bê Sứ &amp; Bánh Tart Huyết Nguyệt
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1.5 tbgm-permanent-black text-black ${
                      done
                        ? 'bg-rose-200 border-rose-500'
                        : 'bg-white/95 border-rose-300 hover:bg-rose-50'
                    }`}
                  >
                    <div className="font-extrabold text-xs">{part.title}</div>
                    <div className="text-[11px] font-semibold">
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
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
                🪞 Gương Cổ Phản Chiếu Thực Tại Song Song
              </h3>
              <button
                type="button"
                onClick={() => {
                  setBloodMirrorActive((v) => !v);
                  bakeryAudio.playChime(330);
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
                  bloodMirrorActive
                    ? 'bg-rose-300 border-rose-500'
                    : 'bg-amber-200 border-amber-400'
                }`}
              >
                {bloodMirrorActive ? '🩸 Đang Bật: Gương Máu' : '☕ Đang Bật: Thực Tại Tiệc Trà'}
              </button>
            </div>

            <div
              className={`p-4 rounded-2xl border-2 space-y-2.5 transition-all tbgm-permanent-black text-black ${
                bloodMirrorActive
                  ? 'bg-rose-100/95 border-rose-400'
                  : 'bg-amber-50/95 border-amber-300'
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
                        className={`p-2.5 rounded-xl border-2 text-xs font-extrabold text-left cursor-pointer tbgm-permanent-black text-black ${
                          found
                            ? 'bg-rose-300 border-rose-600'
                            : 'bg-white/95 border-rose-300 hover:bg-rose-50'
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
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-sky-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                <Video className="w-5 h-5" />
                <span>📼 Băng Ghi Hình VHS Tầng Hầm 03:33 Sáng</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-200 border border-sky-400 font-mono-num text-xs font-extrabold tbgm-permanent-black text-black">
                REC ● 03:33:{String(vhsSecond).padStart(2, '0')}
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
              className="w-full accent-sky-600 cursor-pointer"
            />

            <div className="p-4 rounded-2xl bg-sky-50/95 border-2 border-sky-400 font-mono-num text-xs space-y-1 tbgm-permanent-black text-black">
              {vhsSecond === 13 ? (
                <div className="font-extrabold space-y-1">
                  <div>👁️ [KHUNG HÌNH 03:33:13 — PHÁT HIỆN THỰC THỂ DỊ THƯỜNG]:</div>
                  <div>
                    Một bóng người cao lêu nghêu không có khuôn mặt đang đặt tay lên vai nghi phạm và trao lọ độc dược Belladonna!
                  </div>
                </div>
              ) : (
                <div className="font-semibold">
                  [CAMERA_HẦM_RƯỢU] Hành lang tầng hầm trống trải... Hãy tua tới đúng giây 03:33:13.
                </div>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 7: 🧵 BẢNG GHIM SỢI CHỈ ĐỎ TỘI ÁC */}
        {isVisible('red-string') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
              🧵 Bảng Ghim Sợi Chỉ Đỏ Tội Ác (Red String Mindboard)
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
              Nối sợi chỉ đỏ giữa Nghi Phạm + Hung Khí + Địa Điểm khớp với toàn bộ bằng chứng thu thập được.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={mindSuspect}
                onChange={(e) => setMindSuspect(Number(e.target.value))}
                className="h-9 px-2.5 rounded-xl border border-rose-300 bg-white text-xs font-extrabold tbgm-permanent-black text-black"
              >
                <option value={0}>Nghi phạm: Quản gia</option>
                <option value={1}>Nghi phạm: Nghệ nhân găng nhung</option>
                <option value={2}>Nghi phạm: Kỵ sĩ tuần đêm</option>
              </select>

              <select
                value={mindWeapon}
                onChange={(e) => setMindWeapon(Number(e.target.value))}
                className="h-9 px-2.5 rounded-xl border border-rose-300 bg-white text-xs font-extrabold tbgm-permanent-black text-black"
              >
                <option value={0}>Hung khí: Độc dược Belladonna</option>
                <option value={1}>Hung khí: Dây đàn piano</option>
                <option value={2}>Hung khí: Chân nến bạc</option>
              </select>

              <select
                value={mindRoom}
                onChange={(e) => setMindRoom(Number(e.target.value))}
                className="h-9 px-2.5 rounded-xl border border-rose-300 bg-white text-xs font-extrabold tbgm-permanent-black text-black"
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
              className="w-full h-9 rounded-full bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
            >
              {mindConnected ? '✓ Đã Khóa Sơ Đồ Tội Ác' : '🧵 Kéo Sợi Chỉ Đỏ Kết Nối Chứng Cứ'}
            </button>
          </div>
        )}

        {/* KHUNG RIÊNG 8: 🕯️ NGHI THỨC THẮP 5 NGỌN NẾN ĐEN CẦU HỒN */}
        {isVisible('black-candles') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                <Flame className="w-5 h-5" />
                <span>🕯️ Nghi Thức Thắp 5 Ngọn Nến Đen Cầu Hồn</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setLitCandlesOrder([]);
                  setSeanceComplete(false);
                }}
                className="text-xs font-extrabold underline cursor-pointer tbgm-permanent-black text-black"
              >
                Thắp lại
              </button>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                    className={`p-3 rounded-2xl border-2 text-center cursor-pointer transition-all tbgm-permanent-black text-black ${
                      isLit
                        ? 'bg-amber-200 border-amber-500 shadow-xs'
                        : 'bg-white/95 border-rose-200'
                    }`}
                  >
                    <div className="text-2xl">{isLit ? '🕯️🔥' : '🕯️'}</div>
                    <div className="text-xs font-extrabold mt-1">Nến {num}</div>
                  </button>
                );
              })}
            </div>

            {seanceComplete && (
              <div className="p-3 rounded-xl bg-amber-100 border-2 border-amber-400 text-xs italic font-bold tbgm-permanent-black text-black">
                👻 <strong>Lời chứng từ cõi âm:</strong> “Người cuối cùng bước ra khỏi căn phòng số 13 mang theo chiếc chìa khóa đồng gỉ máu trong túi áo trái...”
              </div>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 9: ⛓️ PHÒNG THẨM VẤN KÍNH MỘT CHIỀU & MÁY ĐO NÓI DỐI */}
        {isVisible('polygraph-room') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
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
                  className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
                    interrogatedCharIdx === idx
                      ? 'bg-purple-200 border-purple-500'
                      : 'bg-white/95 border-purple-200'
                  }`}
                >
                  {c.emoji || '🕵️'} {c.name}
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/95 border-2 border-purple-300 space-y-2 tbgm-permanent-black text-black">
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="font-extrabold">
                  Nghi phạm: {suspectCharacters[interrogatedCharIdx]?.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-extrabold border ${
                    polygraphSpike > 125
                      ? 'bg-rose-200 border-rose-500'
                      : 'bg-emerald-200 border-emerald-500'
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
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer tbgm-permanent-black text-black ${
                      interrogationQIdx === qIdx
                        ? 'bg-rose-200 border-rose-500'
                        : 'bg-white border-purple-200'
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
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
                📖 Nhật Ký Kẻ Sát Nhân &amp; Hơ Lửa Mực Tàng Hình
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCandleUnderDiary((v) => !v);
                  bakeryAudio.playChime(587.33);
                }}
                className="px-3.5 py-1 rounded-full bg-amber-200 border-2 border-amber-400 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
              >
                {candleUnderDiary ? '🕯️ Đang Hơ Lửa Nến' : '🔥 Đưa Ngọn Nến Hơ Trang Giấy'}
              </button>
            </div>

            <div
              className={`p-4 rounded-2xl border-2 text-xs leading-relaxed transition-all tbgm-permanent-black text-black ${
                candleUnderDiary
                  ? 'bg-amber-100/95 border-amber-500 shadow-inner'
                  : 'bg-amber-50/90 border-amber-200'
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
                <p className="italic font-semibold">
                  [Trang giấy cổ bị xé rách chỉ toàn những vết ố trắng... Hãy bấm "Đưa Ngọn Nến Hơ Trang Giấy" để làm hiện chữ viết bằng mực tàng hình!]
                </p>
              )}
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 11: ☎️ CUỘC GỌI NỬA ĐÊM & GIẢI MÃ TÍN HIỆU MORSE */}
        {isVisible('midnight-phone') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                <PhoneCall className="w-5 h-5" />
                <span>☎️ Cuộc Gọi Nửa Đêm (Số: 000-666-3333)</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setPhoneAnswered(true);
                  bakeryAudio.playChime(880);
                }}
                className="px-3 py-1 rounded-full bg-rose-200 border border-rose-400 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
              >
                {phoneAnswered ? 'Đang Nghe Máy...' : '📞 Nhấc Máy Nghe'}
              </button>
            </div>

            {phoneAnswered ? (
              <div className="space-y-2.5">
                <div className="p-3 rounded-xl bg-rose-100/95 border-2 border-rose-300 font-mono-num text-xs tbgm-permanent-black text-black">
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
                    className="flex-1 h-9 px-3 rounded-full border border-rose-300 bg-white/95 text-xs font-extrabold uppercase tbgm-permanent-black text-black"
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
                    className="h-9 px-4 rounded-full bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
                  >
                    Giải Mã Morse
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs font-semibold tbgm-permanent-black text-black">
                Chiếc điện thoại bàn cổ điển không cắm dây điện đang tự động đổ chuông inh ỏi... Anh có dám nhấc máy?
              </p>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 12: 🧪 PHÒNG THÍ NGHIỆM ĐỘC DƯỢC & PHÂN TÍCH HUYẾT THANH */}
        {isVisible('poison-lab') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-emerald-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
              🧪 Phòng Thí Nghiệm Độc Dược &amp; Phân Tích Huyết Thanh
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                    className={`w-full p-2 rounded-xl border-2 text-left text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black ${
                      selectedSample === idx
                        ? 'bg-emerald-200 border-emerald-500'
                        : 'bg-white/95 border-emerald-200'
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
                    className={`w-full p-2 rounded-xl border-2 text-left text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black ${
                      selectedReagent === idx
                        ? 'bg-purple-200 border-purple-500'
                        : 'bg-white/95 border-purple-200'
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
              className="w-full h-9 rounded-full bg-emerald-200 hover:bg-emerald-300 border-2 border-emerald-500 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
            >
              🧪 Tiến Hành Phản Ứng Phân Tích Độc Tố
            </button>

            {toxResult && (
              <div className="p-3 rounded-xl bg-emerald-100 border-2 border-emerald-400 text-xs font-extrabold tbgm-permanent-black text-black">
                {toxResult}
              </div>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 13: 🚪 HÀNH LANG VÔ TẬN & CĂN PHÒNG SỐ 13 */}
        {isVisible('corridor-13') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
                🚪 Hành Lang Vô Tận &amp; Căn Phòng Số 13
              </h3>
              <span className="px-3 py-0.5 rounded-full bg-rose-200 border border-rose-400 text-xs font-extrabold tbgm-permanent-black text-black">
                Tầng Hành Lang: {corridorStage}/3
              </span>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                  className="p-3.5 rounded-2xl bg-rose-50/95 hover:bg-rose-100 border-2 border-rose-300 text-left space-y-1 cursor-pointer transition-all tbgm-permanent-black text-black"
                >
                  <div className="font-display font-bold text-sm tbgm-permanent-black text-black">
                    🚪 Cửa Phòng Số {door.doorNum}
                  </div>
                  <p className="text-[11px] font-semibold">{door.clue}</p>
                  <div className="text-[10px] font-extrabold pt-1">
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
              <div className="p-3 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-xs font-extrabold tbgm-permanent-black text-black">
                🗝️ Chúc mừng Chủ Tiệm! Anh đã phá vỡ vòng lặp Hành Lang Vô Tận và đoạt được Chìa Khóa Đồng Phòng Số 13!
              </div>
            )}
          </div>
        )}

        {/* KHUNG RIÊNG 14: 🎭 ĐÊM TIỆC MẶT NẠ — TRUY TÌM KẺ GIẢ MẠO (DOPPELGÄNGER) */}
        {isVisible('masquerade-doppelganger') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
              🎭 Đêm Tiệc Mặt Nạ — Truy Tìm Thực Thể Nhân Bản (Doppelgänger)
            </h3>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                    className={`p-2.5 rounded-2xl border-2 text-left text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black ${
                      active
                        ? 'bg-rose-200 border-rose-500'
                        : 'bg-white/95 border-rose-200'
                    }`}
                  >
                    <div>
                      {guest.emoji || '🎭'} Vị khách {idx + 1}: {guest.name}
                    </div>
                    <div className="text-[10px] font-semibold mt-0.5">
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
              className="w-full h-9 rounded-full bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer"
            >
              {doppelgangerUnmasked
                ? '✓ Đã Lột Mặt Nạ Thực Thể Doppelgänger!'
                : '🎭 Vạch Trần Kẻ Giả Mạo Đang Chọn'}
            </button>
          </div>
        )}

        {/* KHUNG RIÊNG 15: 🪦 AI KIẾN TẠO HỒ SƠ KỲ ÁN KINH DỊ */}
        {isVisible('ai-cold-case') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center gap-2">
              <Wand2 className="w-5 h-5" />
              <h3 className="font-display font-bold text-base sm:text-lg tbgm-permanent-black text-black">
                🪦 AI Kiến Tạo Hồ Sơ Kỳ Án (AI Cold Case Generator)
              </h3>
            </div>
            <p className="text-xs font-semibold leading-relaxed tbgm-permanent-black text-black">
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
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer text-left tbgm-permanent-black text-black ${
                      aiCaseTheme === preset
                        ? 'bg-rose-200 border-rose-500'
                        : 'bg-white/95 border-rose-200 hover:bg-rose-50'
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
                className="w-full h-9 px-3.5 rounded-2xl border border-rose-300 bg-white/95 text-xs font-bold tbgm-permanent-black text-black"
              />
              <textarea
                value={aiCaseCustomHint}
                onChange={(e) => setAiCaseCustomHint(e.target.value)}
                rows={2}
                placeholder="Tình tiết rùng rợn muốn cài thêm (tùy chọn)..."
                className="w-full rounded-2xl border border-rose-300 bg-white/95 p-2.5 text-xs font-semibold tbgm-permanent-black text-black"
              />
            </div>

            <button
              type="button"
              disabled={isGeneratingAiCase}
              onClick={() => void handleGenerateAiColdCase()}
              className="w-full h-10 rounded-full bg-rose-300 hover:bg-rose-400 border-2 border-rose-500 tbgm-permanent-black text-black text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-60"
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
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-purple-300 bg-white/95 tbgm-permanent-black text-black shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                {horrorGlitchEnabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                <span>👁️ Hiệu Ứng Thị Giác Tâm Linh &amp; Ánh Mắt Bóng Đêm</span>
              </h3>
              <button
                type="button"
                onClick={() => setHorrorGlitchEnabled((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
                  horrorGlitchEnabled
                    ? 'bg-rose-200 border-rose-500'
                    : 'bg-white border-stone-300'
                }`}
              >
                {horrorGlitchEnabled ? 'Đang BẬT Thị Giác Tâm Linh' : 'Đang TẮT'}
              </button>
            </div>
            <p className="text-xs font-semibold tbgm-permanent-black text-black">
              Điều khiển hiện tượng dấu tay máu thoáng qua màn hình và ánh mắt bí ẩn dõi theo từ bóng tối khi độ tỉnh táo giảm thấp.
            </p>

            <div className="p-3.5 rounded-2xl bg-purple-50/95 border-2 border-purple-300 space-y-2 tbgm-permanent-black text-black">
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
                    className={`px-3 py-1 rounded-xl text-xs font-extrabold border cursor-pointer tbgm-permanent-black text-black ${
                      shadowWatcherMode === mode
                        ? 'bg-purple-200 border-purple-500'
                        : 'bg-white border-purple-200'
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
                  className="px-3 py-1 rounded-xl text-xs font-extrabold bg-rose-200 border border-rose-500 cursor-pointer tbgm-permanent-black text-black"
                >
                  🖐️ Thử Triệu Hồi Ảo Giác Dấu Tay Máu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KHUNG RIÊNG 17: 🗝️ TỦ TRƯNG BÀY TANG VẬT BỊ NGUYỀN RỦA */}
        {isVisible('cursed-vault') && (
          <div className="bakery-card rounded-3xl p-5 space-y-3 border-2 border-amber-300 bg-white/95 tbgm-permanent-black text-black shadow-sm lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                  <Key className="w-5 h-5" />
                  <span>
                    🗝️ Tủ Trưng Bày Tang Vật Bị Nguyền Rủa ({unlockedArtifacts.length}/
                    {CURSED_ARTIFACTS.length})
                  </span>
                </h3>
                <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                  className="h-9 px-4 rounded-full bg-amber-200 hover:bg-amber-300 border-2 border-amber-500 tbgm-permanent-black text-black text-xs font-extrabold cursor-pointer shrink-0"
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
                    className={`p-3.5 rounded-2xl border-2 space-y-1.5 transition-all tbgm-permanent-black text-black ${
                      isUnlocked
                        ? 'bg-amber-100/95 border-amber-400 shadow-xs'
                        : 'bg-white/90 border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-2xl">{isUnlocked ? art.icon : '🔒'}</span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-200 border border-rose-400">
                        {art.featureSource}
                      </span>
                    </div>
                    <div className="font-display font-bold text-xs sm:text-sm">{art.name}</div>
                    <p className="text-[11px] font-semibold leading-relaxed">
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

        {/* KHUNG RIÊNG 18: 🩸 HỒ SƠ KỲ ÁN & KẾT CỤC ĐA NHÁNH: CÔNG LÝ HOẶC ĐỒNG LÕA */}
        {isVisible('dual-ending') && (
          <div className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black shadow-sm lg:col-span-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 tbgm-permanent-black text-black">
                <Skull className="w-5 h-5" />
                <span>🩸 Hồ Sơ Kỳ Án &amp; Kết Cục Đa Nhánh: Phán Quyết Công Lý Hoặc Đồng Lõa</span>
              </h3>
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
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 cursor-pointer transition-all tbgm-permanent-black text-black ${
                      activeCaseIdx === i
                        ? 'bg-rose-300 border-rose-500 shadow-2xs'
                        : 'border-rose-200 bg-white hover:bg-rose-50'
                    }`}
                  >
                    {solvedCases.includes(cs.id) ? '✓ ' : '🕯️ '}
                    {cs.id.startsWith('ai-cold-case') ? `Kỳ Án AI ${i + 1}` : `Chương ${i + 1}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="font-display font-bold text-lg tbgm-permanent-black text-black">
                {currentCase.title}
              </div>

              {currentCase.crimeScene && (
                <div className="p-3.5 rounded-2xl bg-rose-100/90 border-2 border-rose-300 text-xs sm:text-sm leading-relaxed italic font-semibold tbgm-permanent-black text-black">
                  “{currentCase.crimeScene}”
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {currentCase.clues.map((clue, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white border border-rose-300 text-xs font-semibold tbgm-permanent-black text-black"
                  >
                    🕯️ <strong>Manh mối {idx + 1}:</strong> {clue}
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-1">
                <div className="font-extrabold text-sm tbgm-permanent-black text-black">
                  {currentCase.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {currentCase.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectCaseAnswer(idx)}
                      className="p-3 rounded-2xl border-2 border-rose-300 bg-white hover:bg-rose-100 text-left text-xs sm:text-sm font-extrabold cursor-pointer transition-all tbgm-permanent-black text-black"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {caseFeedback && (
                <div className="p-3.5 rounded-2xl bg-amber-100/95 border-2 border-amber-400 text-xs sm:text-sm font-extrabold leading-relaxed tbgm-permanent-black text-black">
                  {caseFeedback}
                </div>
              )}

              {/* Lựa chọn Kết Cục Đa Nhánh luôn hiển thị rõ ràng trong khung này */}
              <div className="p-4 rounded-2xl bg-purple-100/95 border-2 border-purple-400 space-y-3 tbgm-permanent-black text-black">
                <div className="font-display font-bold text-sm tbgm-permanent-black text-black">
                  ⚖️ Lựa Chọn Kết Cục Đa Nhánh Cho Hồ Sơ Kỳ Án:
                </div>
                <p className="text-xs font-semibold tbgm-permanent-black text-black">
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
                    className={`h-9 px-4 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
                      endingChoice === 'justice'
                        ? 'bg-amber-300 border-amber-600'
                        : 'bg-white border-amber-400 hover:bg-amber-50'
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
                    className={`h-9 px-4 rounded-full text-xs font-extrabold border-2 cursor-pointer tbgm-permanent-black text-black ${
                      endingChoice === 'accomplice'
                        ? 'bg-rose-300 border-rose-600'
                        : 'bg-white border-rose-400 hover:bg-rose-50'
                    }`}
                  >
                    🩸 Đồng Lõa Bóng Đêm (Đốt Hồ Sơ Bảo Vệ Hung Thủ)
                  </button>
                </div>

                {endingChoice === 'justice' && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-400 text-xs font-semibold tbgm-permanent-black text-black">
                    ⚖️ <strong>Kết cục Công Lý:</strong> Hồ sơ vụ án được niêm phong bằng sáp vàng và công bố trên trang nhất Nhật Báo Nhung Đỏ. Danh tiếng Thám Tử của anh vang danh khắp Tiệm Bánh Giấc Mơ!
                  </div>
                )}

                {endingChoice === 'accomplice' && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-400 text-xs italic font-semibold tbgm-permanent-black text-black space-y-1">
                    <div className="not-italic font-extrabold">
                      🩸 Lời thì thầm của kẻ thủ ác khi anh đốt tập hồ sơ chứng cứ:
                    </div>
                    <p>
                      {currentCase.accompliceConfession ||
                        '“Khi ngọn nến nuốt chửng trang hồ sơ cuối cùng, từ đêm nay sinh mạng và bí mật của em hoàn toàn nằm trong lòng bàn tay anh...”'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================================================================== */}
      {/* KHO 16 Ô KHUNG Ý TƯỞNG & ĐỀ XUẤT KỲ ÁN KINH DỊ RIÊNG LẺ (HORROR IDEAS) */}
      {/* ==================================================================== */}
      <div className="space-y-4 pt-2">
        <div className="bakery-card rounded-3xl p-5 border-2 border-rose-300 bg-rose-50/95 tbgm-permanent-black text-black space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-200 border border-rose-400 text-xs font-extrabold tbgm-permanent-black text-black">
            <span>🕯️ 16 Ô KHUNG Ý TƯỞNG &amp; ĐỀ XUẤT KỲ ÁN KINH DỊ RIÊNG LẺ</span>
          </div>
          <h3 className="font-display font-bold text-lg sm:text-xl tbgm-permanent-black text-black">
            🩸 Bộ Sưu Tập 16 Ý Tưởng Cốt Truyện Kinh Dị / Trinh Thám Rùng Rợn
          </h3>
          <p className="text-xs font-semibold tbgm-permanent-black text-black">
            Chạm vào nút trên bất kỳ ô khung ý tưởng nào bên dưới để nạp thẳng vào AI Kiến Tạo Hồ Sơ Kỳ Án hoặc sao chép sang Nhật Ký Chủ Tiệm.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {HORROR_DETECTIVE_IDEAS.map((idea) => (
            <div
              key={idea.id}
              className="bakery-card rounded-3xl p-5 border-2 border-rose-300 bg-white/95 tbgm-permanent-black text-black flex flex-col justify-between gap-3 shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100 border-2 border-rose-300 flex items-center justify-center text-xl shrink-0">
                    {idea.icon}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-100 border border-purple-300 text-[10px] font-extrabold text-right tbgm-permanent-black text-black">
                    {idea.atmosphereTag}
                  </span>
                </div>

                <h4 className="font-display font-bold text-sm sm:text-base leading-snug tbgm-permanent-black text-black">
                  {idea.title}
                </h4>

                <div className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-amber-100/90 border border-amber-300 tbgm-permanent-black text-black">
                  📍 Hiện trường: {idea.setting}
                </div>

                <p className="text-xs font-semibold leading-relaxed tbgm-permanent-black text-black">
                  {idea.prompt}
                </p>

                <div className="p-2.5 rounded-2xl bg-rose-50/95 border border-rose-300 text-[11px] font-bold leading-relaxed tbgm-permanent-black text-black">
                  🔍 <strong>Manh mối:</strong> {idea.clueHook}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAiCaseTheme(idea.title);
                  setAiCaseCustomHint(`${idea.prompt} — Manh mối: ${idea.clueHook}`);
                  setSelectedFeatureFilter('ai-cold-case');
                  bakeryAudio.playChime(587.33);
                  pushToast(
                    `🪦 Đã nạp ý tưởng "${idea.title}" vào khung AI Kiến Tạo Hồ Sơ Kỳ Án!`,
                    'sparkle'
                  );
                }}
                className="w-full h-9 px-3 rounded-full bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 text-xs font-extrabold cursor-pointer tbgm-permanent-black text-black"
              >
                🪦 Nạp Vào Khung AI Tạo Kỳ Án
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
