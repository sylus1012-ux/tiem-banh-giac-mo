import {
  SCARLET_GAMES_BY_ID,
  SCARLET_ZONES_BY_ID,
  type ScarletDifficulty,
  type ScarletEndingKind,
  type ScarletMechanicKind,
  type ScarletMinigameDef,
} from './scarletKingdomZonesData';

export interface InvestigationRoom {
  id: string;
  name: string;
  emoji: string;
  description: string;
  clues: Array<{
    id: string;
    label: string;
    detail: string;
    isSecret?: boolean;
  }>;
}

export interface InvestigationScenario {
  kind: 'investigation';
  rooms: InvestigationRoom[];
  requiredClues: number;
  finalQuestion: string;
  deductionOptions: string[];
  correctOptionIndex: number;
}

export interface CipherLockScenario {
  kind: 'cipher-lock';
  mode: 'code-4' | 'frequency' | 'clock' | 'runes';
  prompt: string;
  clues: string[];
  targetCode: string;
  targetFreq?: number;
  runeChoices?: string[];
  correctRunes?: string[];
}

export interface AnomalyScene {
  title: string;
  realityText: string;
  mirrorText: string;
  spots: Array<{
    id: string;
    label: string;
    emoji: string;
    isAnomaly: boolean;
    note: string;
  }>;
}

export interface AnomalySpotScenario {
  kind: 'anomaly-spot';
  scenes: AnomalyScene[];
}

export interface CorridorStage {
  stageNumber: number;
  locationPrompt: string;
  hint: string;
  doors: Array<{
    id: string;
    label: string;
    symbol: string;
    clueText: string;
    outcome: 'advance' | 'secret-path' | 'loop' | 'trap';
  }>;
}

export interface CorridorMazeScenario {
  kind: 'corridor-maze';
  stages: CorridorStage[];
}

export interface SurvivalTurnEvent {
  turn: number;
  hourLabel: string;
  description: string;
  actions: Array<{
    id: string;
    label: string;
    outcomeText: string;
    batteryDelta: number;
    sanityDelta: number;
    wardDelta: number;
    isSecretAction?: boolean;
  }>;
}

export interface SurvivalTurnScenario {
  kind: 'survival-turn';
  initialBattery: number;
  initialWard: number;
  events: SurvivalTurnEvent[];
}

export interface TestimonyWitness {
  id: string;
  name: string;
  role: string;
  emoji: string;
  statement: string;
  detailNote: string;
  isLiar: boolean;
}

export interface TestimonyLieScenario {
  kind: 'testimony-lie';
  evidenceBoard: string[];
  witnesses: TestimonyWitness[];
  question: string;
}

export interface MemorySequenceScenario {
  kind: 'memory-sequence';
  tokens: Array<{ id: string; label: string; emoji: string; toneHz: number }>;
  rounds: number[][];
  secretBonusRound: number[];
}

export interface WordSearchScenario {
  kind: 'word-search';
  gridSize: number;
  grid: string[][];
  targetWords: Array<{ word: string; clue: string; coords: Array<[number, number]> }>;
}

export interface QuizQuestion {
  id: string;
  question: string;
  clue?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizChallengeScenario {
  kind: 'quiz-challenge';
  questions: QuizQuestion[];
}

export interface ChatbotMysteryScenario {
  kind: 'chatbot-mystery';
  systemLore: string;
  topics: Array<{
    id: string;
    promptLabel: string;
    entityReply: string;
    clueUnlocked: string;
    trustGain: number;
    isSecretTrigger?: boolean;
  }>;
  truthKeywordHint: string;
  truthKeywords: string[];
  finalDecisionPrompt: string;
  decisionOptions: Array<{
    label: string;
    ending: ScarletEndingKind;
  }>;
}

export type ScarletPlayableScenario =
  | InvestigationScenario
  | CipherLockScenario
  | AnomalySpotScenario
  | CorridorMazeScenario
  | SurvivalTurnScenario
  | TestimonyLieScenario
  | MemorySequenceScenario
  | WordSearchScenario
  | QuizChallengeScenario
  | ChatbotMysteryScenario;

export interface ScarletEndingStory {
  kind: ScarletEndingKind;
  title: string;
  subtitle: string;
  text: string;
}

export interface ScarletFullScenario {
  game: ScarletMinigameDef;
  mechanicData: ScarletPlayableScenario;
  endings: Record<ScarletEndingKind, ScarletEndingStory>;
}

const HANDCRAFTED_INVESTIGATION: Record<number, Partial<InvestigationScenario>> = {
  1: {
    requiredClues: 8,
    finalQuestion: 'Sau khi thu thập đủ manh mối trong 5 khu vực Biệt Thự, sự thật đằng sau cánh cửa tầng hầm là gì?',
    deductionOptions: [
      'Quản gia Raven đã phong ấn linh hồn chủ nhân để bảo vệ chiếc đồng hồ gia tộc khỏi lời nguyền',
      'Kẻ đột nhập từ thị trấn đã phóng hỏa tầng hầm vào năm 1998',
      'Ngôi biệt thự chỉ bị chập điện cũ kỹ, không có thực thể siêu nhiên nào',
      'Chủ nhân biệt thự đã chuyển đi nước ngoài từ thập kỷ trước',
    ],
    correctOptionIndex: 0,
    rooms: [
      {
        id: 'hall',
        name: 'Sảnh Chính',
        emoji: '🕯️',
        description: 'Đèn chùm pha lê tự bật sáng dù cầu dao đã ngắt từ nhiều năm.',
        clues: [
          { id: 'c1', label: 'Thư Mời Sáp Đỏ', detail: 'Phong bì gửi đích danh bạn, dấu sáp in hình vương miện Scarlet.' },
          { id: 'c2', label: 'Vết Chân Bụi Bạc', detail: 'Dấu giày nhỏ dẫn thẳng từ cầu thang gỗ xuống cửa tầng hầm.' },
        ],
      },
      {
        id: 'living',
        name: 'Phòng Khách',
        emoji: '🛋️',
        description: 'Lò sưởi nguội lạnh nhưng vẫn thoang thoảng mùi gỗ tuyết tùng cháy.',
        clues: [
          { id: 'c3', label: 'Tách Trà Vỡ Đôi', detail: 'Tách trà sứ còn vệt son mờ và một mảnh giấy ghi số "19".' },
          { id: 'c4', label: 'Nhật Ký Quản Gia', detail: 'Raven viết: "Đêm nào đèn cũng sáng để ngăn bóng tối tràn lên."' },
        ],
      },
      {
        id: 'library',
        name: 'Thư Viện Cổ',
        emoji: '📚',
        description: 'Kệ sách cao chạm trần, có một cuốn sách gáy đỏ nhô ra ngoài.',
        clues: [
          { id: 'c5', label: 'Gia Phả Gia Tộc', detail: 'Trang cuối ghi khế ước bảo hộ linh hồn gắn liền với Tầng Hầm.' },
          { id: 'c6', label: 'Bùa Chú Bạc (Ẩn)', detail: 'Kẹp giữa trang 120: chỉ người tìm đủ mọi manh mối mới thấy được.', isSecret: true },
        ],
      },
      {
        id: 'bedroom',
        name: 'Phòng Ngủ Chủ Nhân',
        emoji: '🛏️',
        description: 'Chiếc đồng hồ quả quýt đặt trên bàn trang điểm dừng ở 00:00.',
        clues: [
          { id: 'c7', label: 'Mảnh Gương Khắc Chữ', detail: 'Chữ khắc ngược: "Hãy mở khóa tầng hầm bằng sự thật, đừng bằng sợ hãi."' },
          { id: 'c8', label: 'Chìa Khóa Tầng Hầm', detail: 'Giấu bên trong hộp nhung đỏ dưới gối.' },
        ],
      },
      {
        id: 'basement',
        name: 'Tầng Hầm Bí Mật',
        emoji: '⛓️',
        description: 'Căn phòng đá lạnh buốt với vòng tròn nến bạc bao quanh chiếc hộp gia tộc.',
        clues: [
          { id: 'c9', label: 'Bức Thư Thú Nhận', detail: 'Chủ nhân tự nguyện phong ấn ký ức để bảo vệ biệt thự khỏi Thực Thể Đêm.' },
          { id: 'c10', label: 'Ấn Ký Hoàng Kim (Ẩn)', detail: 'Biểu tượng giải thoát vĩnh viễn linh hồn mắc kẹt trong bình pha lê.', isSecret: true },
        ],
      },
    ],
  },
  3: {
    requiredClues: 6,
    finalQuestion: 'Sắp xếp lại trình tự biến cố trên Gác Mái Bị Khóa để kết thúc cuộc điều tra:',
    deductionOptions: [
      'Đồng hồ dừng lúc 02:15 → Hộp nhạc vang lên → Chiếc vali khóa bị giấu sau tranh → Linh hồn chờ người trả lại kỷ vật',
      'Chiếc vali rơi xuống → Cửa sổ tự vỡ → Quản gia đốt sạch hộp nhạc',
      'Hộp nhạc bị đánh cắp ban ngày → Gác mái trống rỗng không có chủ cũ',
      'Cả gia đình chuyển đi để lại đồ đạc cũ làm kho chứa',
    ],
    correctOptionIndex: 0,
    rooms: [
      {
        id: 'music-box',
        name: 'Bàn Hộp Nhạc Cổ',
        emoji: '🎶',
        description: 'Hộp nhạc dây cót bằng gỗ mun tự phát ra ba nốt nhạc chậm rãi.',
        clues: [
          { id: 'a1', label: 'Nắp Hộp Nhạc Khắc Tên', detail: 'Khắc tên Clara & ngày 13/10.' },
          { id: 'a2', label: 'Chìa Khóa Nhỏ Trong Trục Xoay', detail: 'Mở được khóa vali cổ.' },
        ],
      },
      {
        id: 'clock-corner',
        name: 'Góc Đồng Hồ & Vali',
        emoji: '🧳',
        description: 'Chiếc đồng hồ quả lắc bám đầy mạng nhện bên cạnh chiếc vali da nâu.',
        clues: [
          { id: 'a3', label: 'Kim Đồng Hồ 02:15', detail: 'Đúng thời khắc ánh sáng trên gác mái bừng lên mỗi đêm.' },
          { id: 'a4', label: 'Vé Tàu Chưa Sử Dụng', detail: 'Nằm trong vali: Clara chưa từng kịp rời khỏi ngôi nhà này.' },
        ],
      },
      {
        id: 'portrait-wall',
        name: 'Tủ Hồ Sơ & Tranh Chân Dung',
        emoji: '🖼️',
        description: 'Bức tranh chân dung bị xoay úp vào tường che giấu một ngăn tủ nhỏ.',
        clues: [
          { id: 'a5', label: 'Trang Nhật Ký Gác Mái', detail: 'Ghi lại lời hứa quay trở về khi ánh đèn gác mái bật sáng.' },
          { id: 'a6', label: 'Sợi Ruy Băng Đỏ (Ẩn)', detail: 'Kỷ vật giúp linh hồn Clara an nghỉ thanh thản.', isSecret: true },
        ],
      },
    ],
  },
  120: {
    requiredClues: 7,
    finalQuestion: 'Trước cánh cửa cuối cùng của Scarlet Kingdom, đâu là chìa khóa thật sự mở ra True Ending?',
    deductionOptions: [
      'Kết hợp Ký Ức Thật, Lòng Dũng Cảm và Ánh Sáng Bình Minh để khép lại lời nguyền vương quốc đỏ',
      'Đập vỡ mọi cổ vật trong vương quốc để bóng tối tự tan biến',
      'Trao đổi linh hồn với Vua Bóng Đêm để mãi mãi ở lại Scarlet Kingdom',
      'Quay ngược lại Khu Vực I và bỏ mặc toàn bộ hồ sơ điều tra',
    ],
    correctOptionIndex: 0,
    rooms: [
      {
        id: 'gate',
        name: 'Cổng Vương Quốc Đỏ',
        emoji: '🩸',
        description: 'Mười hai ngọn đuốc tượng trưng cho 12 Khu Vực đồng loạt cháy rực.',
        clues: [
          { id: 'f1', label: 'Mảnh Vương Miện Scarlet', detail: 'Ghi lại hành trình của người đã vượt qua bóng tối.' },
          { id: 'f2', label: 'Hồ Sơ 119 Đêm Trước', detail: 'Tất cả manh mối từ các khu vực hội tụ tại đây.' },
        ],
      },
      {
        id: 'throne',
        name: 'Đại Sảnh Ngai Đêm',
        emoji: '👑',
        description: 'Ngai đá đen đặt giữa sảnh, xung quanh là những tấm gương phản chiếu 12 khu vực.',
        clues: [
          { id: 'f3', label: 'Lá Thư Của GGAI Horror Master', detail: '"Chỉ kẻ không đánh mất chính mình mới đủ tư cách mở cánh cửa bình minh."' },
          { id: 'f4', label: 'Ngọn Nến Không Tắt', detail: 'Ánh lửa nhỏ giữ tỉnh táo tinh thần vượt qua màn đêm cuối.' },
        ],
      },
      {
        id: 'dawn-altar',
        name: 'Tế Đàn Bình Minh',
        emoji: '🌅',
        description: 'Nơi giao thoa giữa màn đêm Scarlet Kingdom và thế giới ánh sáng Tiệm Bánh Giấc Mơ.',
        clues: [
          { id: 'f5', label: 'Ấn Ký Hợp Nhất', detail: 'Khớp 3 cổ vật: Đồng Hồ Thật, Chìa Khóa Bạc và Chuông Thanh Tẩy.' },
          { id: 'f6', label: 'Huy Hiệu Đêm Cuối (Ẩn)', detail: 'Bằng chứng tối thượng mở khóa Secret & True Ending.', isSecret: true },
          { id: 'f7', label: 'Lời Nguyền Tan Rã', detail: 'Màn sương đỏ rút lui khi tiếng chuông bình minh vang lên.' },
        ],
      },
    ],
  },
};

const WORD_GRID_POOL: Array<{
  words: Array<{ word: string; clue: string }>;
}> = [
  {
    words: [
      { word: 'GHOST', clue: 'Thực thể vô hình lơ lửng trong hành lang cổ' },
      { word: 'SHADOW', clue: 'Bóng đen di chuyển tách rời chủ nhân' },
      { word: 'CURSE', clue: 'Lời nguyền gia tộc kéo dài hàng thế kỷ' },
      { word: 'SPIRIT', clue: 'Linh hồn còn vương vấn ký ức nhân gian' },
      { word: 'CRYPT', clue: 'Hầm mộ đá ẩn bên dưới nhà nguyện cũ' },
    ],
  },
  {
    words: [
      { word: 'RITUAL', clue: 'Nghi lễ thắp nến lúc 03:33 sáng' },
      { word: 'MIRROR', clue: 'Tấm gương phản chiếu thế giới song song' },
      { word: 'BLOOD', clue: 'Sắc đỏ thẫm đặc trưng của Scarlet Kingdom' },
      { word: 'CANDLE', clue: 'Ánh nến duy nhất giữ vững độ tỉnh táo' },
      { word: 'OMEN', clue: 'Điềm báo siêu nhiên trước khi biến cố xảy ra' },
    ],
  },
  {
    words: [
      { word: 'PHANTOM', clue: 'Bóng ma rạp hát ẩn sau tấm màn nhung' },
      { word: 'KEY', clue: 'Chìa khóa đồng mở căn phòng số 13' },
      { word: 'DIARY', clue: 'Cuốn nhật ký rách trang cất giấu sự thật' },
      { word: 'DOLL', clue: 'Búp bê sứ biết xoay đầu trong tủ kính' },
      { word: 'NIGHT', clue: 'Khoảng thời gian bóng tối ngự trị từ 00:00' },
    ],
  },
];

function buildWordSearchGrid(gameNumber: number): WordSearchScenario {
  const size = 8;
  const set = WORD_GRID_POOL[gameNumber % WORD_GRID_POOL.length];
  const grid: string[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => ''));
  const placed: WordSearchScenario['targetWords'] = [];
  const fillers = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

  set.words.slice(0, 4).forEach((entry, idx) => {
    const word = entry.word.toUpperCase().slice(0, size);
    const coords: Array<[number, number]> = [];
    if (idx === 0) {
      // Horizontal row 0
      for (let c = 0; c < word.length; c++) {
        grid[0][c] = word[c];
        coords.push([0, c]);
      }
    } else if (idx === 1) {
      // Vertical col 7
      for (let r = 0; r < word.length; r++) {
        grid[r][7] = word[r];
        coords.push([r, 7]);
      }
    } else if (idx === 2) {
      // Horizontal row 6
      const startCol = Math.max(0, 6 - word.length);
      for (let c = 0; c < word.length; c++) {
        grid[6][startCol + c] = word[c];
        coords.push([6, startCol + c]);
      }
    } else {
      // Vertical col 1 starting row 2
      for (let r = 0; r < word.length && 2 + r < size; r++) {
        grid[2 + r][1] = word[r];
        coords.push([2 + r, 1]);
      }
    }
    placed.push({ word, clue: entry.clue, coords });
  });

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        const seed = (gameNumber * 31 + r * 17 + c * 13) % fillers.length;
        grid[r][c] = fillers[seed];
      }
    }
  }

  return {
    kind: 'word-search',
    gridSize: size,
    grid,
    targetWords: placed,
  };
}

function buildInvestigationScenario(game: ScarletMinigameDef): InvestigationScenario {
  const override = HANDCRAFTED_INVESTIGATION[game.number];
  if (override && override.rooms) {
    return {
      kind: 'investigation',
      rooms: override.rooms,
      requiredClues: override.requiredClues || 5,
      finalQuestion: override.finalQuestion || `Xác định chân tướng của "${game.titleVi}"`,
      deductionOptions: override.deductionOptions || [],
      correctOptionIndex: override.correctOptionIndex ?? 0,
    };
  }

  const zone = SCARLET_ZONES_BY_ID.get(game.zoneId);
  const zName = zone?.titleVi || 'Khu Vực Cấm';
  return {
    kind: 'investigation',
    requiredClues: 5,
    rooms: [
      {
        id: `r-${game.number}-1`,
        name: `Lối Vào ${game.titleVi}`,
        emoji: game.emoji,
        description: `Không khí tại lối vào ${game.titleVi} (${zName}) lạnh buốt bất thường.`,
        clues: [
          { id: `c-${game.number}-1`, label: 'Mảnh Ghi Chú Cũ', detail: `Ghi lại thời điểm ${game.titleEn} bị phong tỏa lúc 00:00.` },
          { id: `c-${game.number}-2`, label: 'Dấu Vết Vật Lý', detail: 'Vết xước kéo dài về phía trung tâm căn phòng bị khóa.' },
        ],
      },
      {
        id: `r-${game.number}-2`,
        name: 'Khu Vực Trung Tâm',
        emoji: '🕯️',
        description: `Ánh sáng yếu ớt hắt lên những vật chứng còn nguyên vẹn sau nhiều năm.`,
        clues: [
          { id: `c-${game.number}-3`, label: 'Hồ Sơ Nhân Chứng', detail: `${game.aiPersonaName} từng nhắc tới một mật khẩu giấu trong góc khuất.` },
          { id: `c-${game.number}-4`, label: 'Chìa Khóa Phụ', detail: 'Chiếc chìa khóa nhỏ mở ra ngăn bí mật cuối cùng.' },
        ],
      },
      {
        id: `r-${game.number}-3`,
        name: 'Căn Phòng Bí Mật',
        emoji: '🗝️',
        description: 'Nơi cất giữ nguyên nhân thực sự dẫn đến hiện tượng siêu nhiên tại đây.',
        clues: [
          { id: `c-${game.number}-5`, label: 'Vật Chứng Quyết Định', detail: `Bằng chứng xác nhận lời nguyền của ${game.titleVi} xuất phát từ một khế ước bị phá vỡ.` },
          { id: `c-${game.number}-6`, label: 'Kỷ Vật Bí Ẩn (Ẩn)', detail: 'Thu thập kỷ vật này giúp mở khóa Secret Ending ẩn giấu.', isSecret: true },
        ],
      },
    ],
    finalQuestion: `Dựa trên hồ sơ thu thập được tại "${game.titleVi}", kết luận chính xác nhất là gì?`,
    deductionOptions: [
      `Thực hiện nghi thức khôi phục khế ước và phá giải nguồn gốc lời nguyền tại ${game.titleVi}`,
      'Bỏ qua toàn bộ manh mối và rời khỏi hiện trường trước khi xem xét hồ sơ',
      'Đổ lỗi cho sự cố thời tiết và tắt toàn bộ thiết bị điều tra',
      'Phá hủy vật chứng ẩn khiến vòng lặp siêu nhiên tiếp tục tái diễn',
    ],
    correctOptionIndex: 0,
  };
}

function buildCipherScenario(game: ScarletMinigameDef): CipherLockScenario {
  const n = game.number;
  if (n === 2 || n === 13 || n === 59) {
    const freq = n === 2 ? 66.6 : n === 13 ? 74.2 : 88.4;
    return {
      kind: 'cipher-lock',
      mode: 'frequency',
      prompt: `Xoay nút dò sóng để khóa đúng tần số thật giữa hàng loạt tiếng nhiễu trắng của ${game.titleVi}.`,
      clues: [
        `Tín hiệu thật phát ra đều đặn quanh dải ${Math.floor(freq)}.x MHz.`,
        `Giọng nói ${game.aiPersonaName} trở nên rõ nét nhất khi kim báo tín hiệu đạt ≥ 92%.`,
        `Số thập phân cuối cùng trùng với chữ số .${Math.round((freq % 1) * 10)}.`,
      ],
      targetCode: String(freq),
      targetFreq: freq,
    };
  }

  if (n === 44 || n === 76) {
    return {
      kind: 'cipher-lock',
      mode: 'clock',
      prompt: `Đồng bộ toàn bộ kim đồng hồ cổ của ${game.titleVi} về đúng thời khắc phá giải lời nguyền.`,
      clues: [
        'Bóng tối bắt đầu tràn vào căn phòng lúc 03 giờ sáng.',
        'Kim phút dừng ở phút thứ 33 — thời khắc ma mị nhất đêm.',
        'Nhập 4 chữ số giờ & phút liên tiếp (HHMM) để khóa bánh răng vàng.',
      ],
      targetCode: '0333',
    };
  }

  if (n === 42 || n === 82 || n === 119) {
    return {
      kind: 'cipher-lock',
      mode: 'runes',
      prompt: `Chọn đúng chuỗi 4 biểu tượng cổ ngữ để kích hoạt cơ chế phong ấn của ${game.titleVi}.`,
      clues: [
        'Bắt đầu bằng ánh sáng dẫn đường (🕯️), tiếp nối bằng dấu ấn thời gian (⏳).',
        'Thứ ba là biểu tượng phản chiếu sự thật (🪞) và kết thúc bằng chìa khóa giải thoát (🗝️).',
      ],
      targetCode: '🕯️⏳🪞🗝️',
      runeChoices: ['🕯️', '⏳', '🪞', '🗝️', '💀', '🌑'],
      correctRunes: ['🕯️', '⏳', '🪞', '🗝️'],
    };
  }

  const d1 = ((n * 3) % 8) + 1;
  const d2 = ((n * 7) % 9);
  const d3 = ((n * 5) % 9);
  const d4 = ((n * 9) % 8) + 1;
  const code = `${d1}${d2}${d3}${d4}`;

  return {
    kind: 'cipher-lock',
    mode: 'code-4',
    prompt: `Giải mật mã 4 chữ số đang khóa chặt cửa thoát hiểm của "${game.titleVi}".`,
    clues: [
      `Chữ số đầu tiên nằm trên bìa hồ sơ #${game.code}: đó là số ${d1}.`,
      `Tổng hai chữ số giữa là ${d2 + d3}, trong đó số thứ hai là ${d2} và số thứ ba là ${d3}.`,
      `Chữ số cuối cùng được khắc sau mặt gương: số ${d4}.`,
    ],
    targetCode: code,
  };
}

function buildAnomalyScenario(game: ScarletMinigameDef): AnomalySpotScenario {
  return {
    kind: 'anomaly-spot',
    scenes: [
      {
        title: `Màn 1 — Quan Sát ${game.titleVi}`,
        realityText: 'Trong khung cảnh thực: ngọn nến đặt bên trái, chiếc ghế hướng về cửa sổ, bức tranh phong cảnh mùa thu.',
        mirrorText: 'Trong ảnh phản chiếu / camera: kiểm tra 4 chi tiết bên dưới và chạm đúng 2 điểm bất thường!',
        spots: [
          { id: 's1', label: 'Ngọn nến đổi màu lửa xanh', emoji: '🕯️', isAnomaly: true, note: 'Ngọn nến thực tế cháy màu vàng ấm!' },
          { id: 's2', label: 'Giá sách đặt sát góc tường', emoji: '📚', isAnomaly: false, note: 'Chi tiết này hoàn toàn trùng khớp với thực tại.' },
          { id: 's3', label: 'Bóng người không mắt sau rèm', emoji: '👁️', isAnomaly: true, note: 'Thực thể lạ vừa xuất hiện trong khung ảnh!' },
          { id: 's4', label: 'Đồng hồ treo tường cổ', emoji: '🕰️', isAnomaly: false, note: 'Kim đồng hồ vẫn đứng yên bình thường.' },
        ],
      },
      {
        title: `Màn 2 — Biến Dạng Không Gian`,
        realityText: 'Bàn trà có 2 chiếc tách trắng, rèm cửa khép kín và sàn gỗ sạch bóng.',
        mirrorText: 'Khung hình lúc 02:15 phát hiện dấu hiệu thay đổi vị trí vật thể.',
        spots: [
          { id: 's5', label: 'Dấu chân bùn bạc trên sàn', emoji: '👣', isAnomaly: true, note: 'Vừa có thứ gì đó bước qua giữa phòng!' },
          { id: 's6', label: 'Hai tách trà sứ trắng', emoji: '☕', isAnomaly: false, note: 'Số lượng tách vẫn giữ nguyên là hai.' },
          { id: 's7', label: 'Cửa sổ hé mở dù trời gió lặng', emoji: '🪟', isAnomaly: true, note: 'Khung cửa tự mở từ phía bên ngoài!' },
          { id: 's8', label: 'Bình hoa khô trên bàn', emoji: '🥀', isAnomaly: false, note: 'Bình hoa vẫn ở đúng vị trí ban đầu.' },
        ],
      },
    ],
  };
}

function buildCorridorMazeScenario(game: ScarletMinigameDef): CorridorMazeScenario {
  return {
    kind: 'corridor-maze',
    stages: [
      {
        stageNumber: 1,
        locationPrompt: `Chặng 1 tại ${game.titleVi}: Có 3 lối rẽ mờ sương trước mặt bạn.`,
        hint: 'Luôn tìm dấu ấn Ánh Trăng Bạc (🌙) để không bị rơi vào vòng lặp.',
        doors: [
          { id: 'd1a', label: 'Cửa Khắc Mặt Trăng', symbol: '🌙', clueText: 'Có làn gió mát và ánh bạc dịu nhẹ.', outcome: 'advance' },
          { id: 'd1b', label: 'Cửa Gỗ Đỏ Rỉ Máu', symbol: '🩸', clueText: 'Nghe tiếng cào cửa dồn dập bên trong.', outcome: 'trap' },
          { id: 'd1c', label: 'Cửa Không Tay Nắm', symbol: '🔁', clueText: 'Hành lang phía sau trông giống hệt lúc mới vào.', outcome: 'loop' },
        ],
      },
      {
        stageNumber: 2,
        locationPrompt: 'Chặng 2: Hành lang chia làm ba nhánh dẫn sâu vào bóng tối.',
        hint: 'Tránh ánh đèn đỏ rực giả mạo lối thoát; chọn lối có Ngọn Nến Xanh hoặc Đèn Bão.',
        doors: [
          { id: 'd2a', label: 'Lối Có Chữ EXIT Đỏ', symbol: '🚨', clueText: 'Đèn nhấp nháy bất thường như đang dụ dỗ.', outcome: 'trap' },
          { id: 'd2b', label: 'Ngã Rẽ Ngọn Nến Ấm', symbol: '🕯️', clueText: 'Sáp nến mới chảy chỉ đường về sảnh trung tâm.', outcome: 'advance' },
          { id: 'd2c', label: 'Hầm Cầu Thang Xoắn', symbol: '🌀', clueText: 'Tiếng bước chân của chính bạn vọng ngược lại.', outcome: 'loop' },
        ],
      },
      {
        stageNumber: 3,
        locationPrompt: 'Chặng 3 (Cuối): Lựa chọn cánh cửa định mệnh để hoàn thành hành trình!',
        hint: 'Cửa Ngôi Sao Bạc mở lối thoát an toàn; Cửa Bí Mật Khảm Vương Miện mở Secret Ending!',
        doors: [
          { id: 'd3a', label: 'Cổng Ngôi Sao Bạc', symbol: '✨', clueText: 'Lối thoát chuẩn dẫn thẳng ra khu vực an toàn.', outcome: 'advance' },
          { id: 'd3b', label: 'Cửa Ẩn Khảm Vương Miện', symbol: '👑', clueText: 'Khóa bằng dấu ấn Scarlet — chứa đựng bí mật thật của khu vực.', outcome: 'secret-path' },
          { id: 'd3c', label: 'Cửa Bóng Tối Vô Tận', symbol: '🌑', clueText: 'Không có bất kỳ luồng không khí nào lọt qua.', outcome: 'trap' },
        ],
      },
    ],
  };
}

function buildSurvivalTurnScenario(game: ScarletMinigameDef): SurvivalTurnScenario {
  return {
    kind: 'survival-turn',
    initialBattery: 80,
    initialWard: 2,
    events: [
      {
        turn: 1,
        hourLabel: '00:30 — Bóng Tối Tràn Tới',
        description: `Tại ${game.titleVi}, nhiệt độ đột ngột tụt xuống 2°C và có tiếng gõ nhẹ từ rìa bóng tối.`,
        actions: [
          { id: 'a1', label: 'Bật đèn chiếu kiểm tra nhanh (-15% Pin)', outcomeText: 'Ánh đèn xua tan bóng đen đang tiến lại gần!', batteryDelta: -15, sanityDelta: 5, wardDelta: 0 },
          { id: 'a2', label: 'Dùng Bùa Hộ Mệnh giữ bình tĩnh (-1 Bùa)', outcomeText: 'Vòng bảo hộ tỏa sáng ấm áp, tiết kiệm hoàn toàn pin!', batteryDelta: 0, sanityDelta: 12, wardDelta: -1, isSecretAction: true },
          { id: 'a3', label: 'Nín thở ẩn nấp trong bóng tối', outcomeText: 'Tiết kiệm được pin nhưng tinh thần bị đè nén nặng nề.', batteryDelta: 0, sanityDelta: -18, wardDelta: 0 },
        ],
      },
      {
        turn: 2,
        hourLabel: '01:45 — Tín Hiệu Cứu Viện',
        description: 'Bạn phát hiện một hòm tiếp tế nằm cạnh khu vực sương mù dày đặc.',
        actions: [
          { id: 'b1', label: 'Liều mình thu hồi pin dự phòng (+30% Pin, -10 Tỉnh táo)', outcomeText: 'Nhặt được pin mới và một mẩu bản đồ thoát hiểm!', batteryDelta: 30, sanityDelta: -10, wardDelta: 0 },
          { id: 'b2', label: 'Đi vòng theo lối an toàn (+1 Bùa)', outcomeText: 'Tìm thấy lá bùa muối bạc rơi trên lối đi.', batteryDelta: -10, sanityDelta: 5, wardDelta: 1 },
        ],
      },
      {
        turn: 3,
        hourLabel: '03:00 — Thời Khắc Nguy Hiểm Nhất',
        description: `Thực thể của ${game.titleVi} xuất hiện ngay trước cửa trú ẩn!`,
        actions: [
          { id: 'c1', label: 'Chiếu đèn UV công suất tối đa (-25% Pin)', outcomeText: 'Thực thể gào thét rồi tan biến vào sương đêm!', batteryDelta: -25, sanityDelta: 0, wardDelta: 0 },
          { id: 'c2', label: 'Kích hoạt Bùa Phong Ấn Cổ (-1 Bùa)', outcomeText: 'Phong ấn hoàn hảo không tốn pin — mở ra manh mối bí mật!', batteryDelta: 0, sanityDelta: 15, wardDelta: -1, isSecretAction: true },
        ],
      },
      {
        turn: 4,
        hourLabel: '04:30 — Hừng Đông Gần Kề',
        description: 'Ánh sáng bình minh bắt đầu ló dạng ngoài ranh giới khu vực.',
        actions: [
          { id: 'd1', label: 'Chạy nước rút về cổng an toàn (-15% Pin)', outcomeText: 'Bạn đã vượt qua màn đêm sống sót ngoạn mục!', batteryDelta: -15, sanityDelta: 10, wardDelta: 0 },
          { id: 'd2', label: 'Thu thập nhật ký cuối trước khi rời đi (+Tỉnh táo)', outcomeText: 'Lấy trọn nhật ký sự thật và bình an đón bình minh!', batteryDelta: -10, sanityDelta: 15, wardDelta: 0, isSecretAction: true },
        ],
      },
    ],
  };
}

function buildTestimonyLieScenario(game: ScarletMinigameDef): TestimonyLieScenario {
  return {
    kind: 'testimony-lie',
    evidenceBoard: [
      'Bằng chứng 1: Đồng hồ hiện trường đứng kim đúng 02:10 sáng do va đập.',
      'Bằng chứng 2: Camera hành lang ghi nhận trời đổ mưa lớn từ 01:45 đến 03:00.',
      'Bằng chứng 3: Cửa sổ phòng kín bị khóa chốt từ bên trong, chìa khóa nằm trên bàn.',
    ],
    question: `Dựa vào 3 bằng chứng vật lý trên, nhân chứng nào tại "${game.titleVi}" đang nói dối?`,
    witnesses: [
      {
        id: 'w1',
        name: 'Nhân Chứng Số 1 (Quản Phòng)',
        role: 'Người giữ chìa khóa dự phòng',
        emoji: '🕯️',
        statement: 'Tôi nghe tiếng đồng hồ rơi vỡ vào khoảng 02:10, lúc đó ngoài trời đang mưa tầm tã.',
        detailNote: 'Khớp hoàn toàn với mốc giờ đồng hồ và thời tiết ghi nhận.',
        isLiar: false,
      },
      {
        id: 'w2',
        name: 'Nhân Chứng Số 2 (Vị Khách Áo Đen)',
        role: 'Khách lưu trú cuối hành lang',
        emoji: '🎭',
        statement: 'Tôi ra sân hít thở lúc 02:15, bầu trời đầy sao khô ráo, không hề có giọt mưa nào cả!',
        detailNote: 'Mâu thuẫn trực tiếp với Bằng chứng 2: lúc 02:15 trời đang mưa lớn!',
        isLiar: true,
      },
      {
        id: 'w3',
        name: 'Nhân Chứng Số 3 (Bảo Vệ Đêm)',
        role: 'Người kiểm tra cửa sổ',
        emoji: '🔦',
        statement: 'Khi tôi phá cửa vào kiểm tra, chốt cửa sổ vẫn khóa chặt từ bên trong.',
        detailNote: 'Trùng khớp hoàn toàn với Bằng chứng 3 tại hiện trường.',
        isLiar: false,
      },
    ],
  };
}

function buildMemorySequenceScenario(game: ScarletMinigameDef): MemorySequenceScenario {
  const n = game.number;
  const r1 = [n % 4, (n + 1) % 4, (n + 2) % 4];
  const r2 = [(n + 2) % 4, n % 4, (n + 3) % 4, (n + 1) % 4];
  const r3 = [(n + 1) % 4, (n + 3) % 4, n % 4, (n + 2) % 4, (n + 1) % 4];
  return {
    kind: 'memory-sequence',
    tokens: [
      { id: 't0', label: 'Ngọn Nến Đỏ', emoji: '🕯️', toneHz: 392 },
      { id: 't1', label: 'Chuông Bạc', emoji: '🔔', toneHz: 493.88 },
      { id: 't2', label: 'Gương Cổ', emoji: '🪞', toneHz: 587.33 },
      { id: 't3', label: 'Chìa Khóa Đêm', emoji: '🗝️', toneHz: 659.25 },
    ],
    rounds: [r1, r2],
    secretBonusRound: r3,
  };
}

const QUIZ_BANKS: QuizQuestion[][] = [
  [
    {
      id: 'q1',
      question: 'Thời khắc nào thường được gọi là "Giờ Phù Thủy" (Witching Hour) trong truyền thuyết siêu nhiên?',
      options: ['03:00 – 03:33 sáng', '12:00 trưa', '18:30 tối', '06:00 sáng'],
      correctIndex: 0,
      explanation: 'Khoảng 03:00–03:33 sáng được xem là thời khắc ranh giới giữa thế giới sống và tâm linh mỏng nhất.',
    },
    {
      id: 'q2',
      question: 'Thiết bị nào chuyên dùng để thu sóng tần số radio bị nhiễu nhằm nghe giọng nói linh hồn?',
      options: ['Máy EVP Spirit Box', 'La bàn thủy tinh', 'Kính lúp UV', 'Đồng hồ cát'],
      correctIndex: 0,
      explanation: 'Spirit Box (EVP) quét liên tục các dải tần số để bắt những âm thanh bất thường.',
    },
    {
      id: 'q3',
      question: 'Theo truyền thuyết đô thị Thang Máy Nửa Đêm, tầng nào thường là điểm kích hoạt nghi thức chuyển chiều không gian?',
      options: ['Tầng 5 & Tầng 10', 'Tầng hầm B3', 'Tầng thượng mái nhà', 'Tầng trệt lễ tân'],
      correctIndex: 0,
      explanation: 'Chuỗi bấm 4-2-6-2-10-5 là mô típ kinh điển của truyền thuyết Thang Máy Nửa Đêm.',
    },
    {
      id: 'q4',
      question: 'Dấu hiệu nào giúp phân biệt Doppelgänger (Kẻ Giả Mạo) trong gương cổ?',
      options: ['Bóng phản chiếu cử động lệch nhịp hoặc không có bóng đổ', 'Thích uống trà nóng', 'Có tiếng cười vang lớn', 'Mang đồng hồ điện tử'],
      correctIndex: 0,
      explanation: 'Hình phản chiếu lệch nhịp với thực tại là dấu hiệu kinh điển của thực thể Doppelgänger.',
    },
  ],
  [
    {
      id: 'q1',
      question: 'Đoán tên thực thể: Di chuyển đồ vật trong phòng, tạo tiếng gõ tường và thích làm rơi sách từ trên kệ?',
      options: ['Poltergeist (Ma Phá Phách)', 'Banshee', 'Siren', 'Doppelgänger'],
      correctIndex: 0,
      explanation: 'Poltergeist nổi tiếng với khả năng tác động vật lý lên đồ vật xung quanh.',
    },
    {
      id: 'q2',
      question: 'Câu đố bóng tối: "Ta không có miệng vẫn thì thầm, không có chân vẫn theo sau bạn dưới ánh đèn. Ta là gì?"',
      options: ['Cái Bóng (Shadow)', 'Ngọn Gió', 'Chiếc Chuông', 'Bụi Phấn'],
      correctIndex: 0,
      explanation: 'Cái bóng luôn bám theo người dưới ánh đèn nhưng hoàn toàn vô hình trong bóng tối tuyệt đối.',
    },
    {
      id: 'q3',
      question: 'Khi đèn pin trong phòng tối nhấp nháy liên tục kèm nhiệt độ giảm xuống dưới 0°C, điều gì sắp xảy ra?',
      options: ['Thực thể đang ở rất gần hiện trường', 'Bóng đèn vừa hết hạn bảo hành', 'Trời sắp đổ nắng gắt', 'Hệ thống sưởi đang hoạt động tốt'],
      correctIndex: 0,
      explanation: 'Sụt nhiệt đột ngột và nhiễu điện từ là hai dấu hiệu đặc trưng khi linh hồn xuất hiện.',
    },
    {
      id: 'q4',
      question: 'Bài kiểm tra bẫy: Trong một căn phòng có 5 ngọn nến đang cháy, có 3 ngọn bị gió thổi tắt. Cuối cùng còn lại mấy ngọn nến?',
      options: ['Còn nguyên 3 ngọn đã tắt (2 ngọn kia cháy hết thành sáp!)', 'Còn 2 ngọn', 'Còn 5 ngọn', 'Không còn ngọn nào'],
      correctIndex: 0,
      explanation: '2 ngọn không tắt sẽ cháy hết sạch, chỉ còn lại 3 ngọn đã bị thổi tắt nguyên vẹn!',
    },
  ],
];

function buildQuizScenario(game: ScarletMinigameDef): QuizChallengeScenario {
  const base = QUIZ_BANKS[game.number % QUIZ_BANKS.length];
  const customLead: QuizQuestion = {
    id: `q-lead-${game.number}`,
    question: `[${game.titleVi}] Theo hồ sơ điều tra #${game.code}, đâu là nguyên tắc sống còn quan trọng nhất tại đây?`,
    clue: game.synopsis,
    options: [
      `Giữ vững tỉnh táo, đối chiếu manh mối và làm đúng quy trình của ${game.aiRoleTitle}`,
      'Nhắm mắt chạy thẳng về phía có tiếng gọi quen thuộc',
      'Tắt toàn bộ nguồn sáng và ném bỏ nhật ký điều tra',
      'Tin tưởng tuyệt đối mọi thông điệp chưa được kiểm chứng',
    ],
    correctIndex: 0,
    explanation: `Trong "${game.titleVi}", kiểm chứng manh mối cùng ${game.aiPersonaName} luôn giúp bạn tránh bẫy tử thần.`,
  };
  return {
    kind: 'quiz-challenge',
    questions: [customLead, ...base.slice(0, 3)],
  };
}

function buildChatbotMysteryScenario(game: ScarletMinigameDef): ChatbotMysteryScenario {
  const n = game.number;
  const keyword = n === 106 ? 'BREAK' : n === 110 ? 'SCARLET' : n === 89 ? 'LIGHT' : 'TRUTH';
  return {
    kind: 'chatbot-mystery',
    systemLore: `${game.aiPersonaName} (${game.aiRoleTitle}) đang kết nối trực tiếp trong phiên điều tra "${game.titleVi}". Hãy trò chuyện, thu thập manh mối và khám phá sự thật đằng sau lớp mặt nạ dữ liệu.`,
    topics: [
      {
        id: 't1',
        promptLabel: 'Hỏi về nguồn gốc & lý do thực thể xuất hiện tại đây',
        entityReply: `"${game.aiOpeningLine}" Tôi bị kẹt lại kể từ đêm ${game.titleVi} ngừng hoạt động... Mọi người đều rời đi nhưng ký ức của họ vẫn còn mắc kẹt trong tường.`,
        clueUnlocked: `Ký ức của ${game.aiPersonaName} gắn liền với một lời hứa chưa trọn vẹn.`,
        trustGain: 30,
      },
      {
        id: 't2',
        promptLabel: 'Kiểm tra dấu hiệu bất thường trong câu trả lời của thực thể',
        entityReply: `Bạn tinh mắt thật đấy... Dòng thời gian của tôi bị lặp lại mỗi 00:00. Chỉ khi có người đọc đúng mật mã "${keyword}", vòng lặp mới chịu dừng lại.`,
        clueUnlocked: `Phát hiện từ khóa mở khóa chân tướng: ${keyword}`,
        trustGain: 35,
        isSecretTrigger: true,
      },
      {
        id: 't3',
        promptLabel: 'Đề nghị hợp tác để hóa giải lời nguyền cùng nhau',
        entityReply: `Nếu bạn thật sự muốn giúp tôi thay vì chỉ chạy trốn... hãy giữ lời hứa và đừng quên cái tên "${game.aiPersonaName}" khi bước ra khỏi đây.`,
        clueUnlocked: `${game.aiPersonaName} đã trao toàn bộ niềm tin cho bạn.`,
        trustGain: 35,
      },
    ],
    truthKeywordHint: `Nhập hoặc gửi từ khóa "${keyword}" (hoặc trò chuyện sâu với thực thể) để mở khóa Secret/True Ending!`,
    truthKeywords: [keyword, 'SỰ THẬT', 'SU THAT', 'GIẢI THOÁT', 'GIAI THOAT', 'SCARLET', 'BREAK'],
    finalDecisionPrompt: `Kết nối sắp khép lại. Bạn quyết định kết thúc cuộc đối thoại với ${game.aiPersonaName} như thế nào?`,
    decisionOptions: [
      { label: '🕯️ Ngắt kết nối an toàn và lưu lại toàn bộ log hồ sơ', ending: 'normal' },
      { label: '🗝️ Nhập từ khóa bí mật & giải phóng ký ức bị khóa của thực thể', ending: 'secret' },
      { label: '🩸 Thức tỉnh chân tướng tối hậu và kết bạn đồng hành vĩnh viễn', ending: 'true' },
    ],
  };
}

export function getScarletScenario(
  gameId: string,
  _difficulty: ScarletDifficulty = 'normal'
): ScarletFullScenario {
  const game = SCARLET_GAMES_BY_ID.get(gameId);
  if (!game) {
    throw new Error(`Unknown Scarlet Kingdom minigame: ${gameId}`);
  }

  let mechanicData: ScarletPlayableScenario;
  const m: ScarletMechanicKind = game.mechanic;
  if (m === 'investigation') mechanicData = buildInvestigationScenario(game);
  else if (m === 'cipher-lock') mechanicData = buildCipherScenario(game);
  else if (m === 'anomaly-spot') mechanicData = buildAnomalyScenario(game);
  else if (m === 'corridor-maze') mechanicData = buildCorridorMazeScenario(game);
  else if (m === 'survival-turn') mechanicData = buildSurvivalTurnScenario(game);
  else if (m === 'testimony-lie') mechanicData = buildTestimonyLieScenario(game);
  else if (m === 'memory-sequence') mechanicData = buildMemorySequenceScenario(game);
  else if (m === 'word-search') mechanicData = buildWordSearchGrid(game.number);
  else if (m === 'quiz-challenge') mechanicData = buildQuizScenario(game);
  else mechanicData = buildChatbotMysteryScenario(game);

  const endings: Record<ScarletEndingKind, ScarletEndingStory> = {
    normal: {
      kind: 'normal',
      title: `Kết Cục An Toàn — ${game.titleVi}`,
      subtitle: 'Normal Ending · Thoát Khỏi Hiện Trường',
      text: `Bạn đã vượt qua thử thách "${game.titleVi}" và ghi nhận đầy đủ nhật ký cơ bản. Dù một vài bí mật sâu kín nhất vẫn còn ẩn sau màn sương, bạn đã toàn mạng trở về an toàn.`,
    },
    secret: {
      kind: 'secret',
      title: `Kết Cục Bí Mật — Mảnh Ký Ức Ẩn Của ${game.titleEn}`,
      subtitle: 'Secret Ending · Phát Hiện Manh Mối Ẩn',
      text: `Nhờ không bỏ qua những chi tiết ẩn giấu tinh vi nhất, bạn đã tìm thấy kỷ vật bí mật của ${game.aiPersonaName}. Một cánh cửa ẩn mở ra, hé lộ nửa sự thật ít người từng chạm tới!`,
    },
    true: {
      kind: 'true',
      title: `Chân Tướng Tối Hậu — Sự Thật Trọn Vẹn`,
      subtitle: 'True Ending · Giải Thoát Hoàn Toàn',
      text: `Toàn bộ manh mối tại "${game.titleVi}" đã khớp nối hoàn mỹ với độ tỉnh táo vững vàng. Lời nguyền được hóa giải tận gốc, ${game.aiPersonaName} mỉm cười chào tạm biệt trong ánh bình minh đầu tiên!`,
    },
  };

  return { game, mechanicData, endings };
}
