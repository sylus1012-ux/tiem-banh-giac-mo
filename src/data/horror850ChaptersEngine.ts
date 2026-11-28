export const TOTAL_HORROR_CHAPTERS = 850;
export const RIDDLES_PER_CHAPTER = 105; // 100+ riddles per chapter (89,250 total riddles)

export interface HorrorChapterArc {
  arcIndex: number;
  startChapter: number;
  endChapter: number;
  arcTitle: string;
  arcLocation: string;
  arcEmoji: string;
}

export interface GeneratedHorrorRiddle {
  id: string;
  chapterNumber: number;
  riddleNumber: number;
  chapterTitle: string;
  riddleTitle: string;
  crimeScene: string;
  clues: [string, string, string];
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  twistReveal: string;
  accompliceConfession: string;
}

export const HORROR_CHAPTER_ARCS: HorrorChapterArc[] = [
  { arcIndex: 1, startChapter: 1, endChapter: 50, arcTitle: 'Hồi I: Xưởng Búp Bê Sứ Khâu Miệng', arcLocation: 'Hầm Lò Nướng Cổ Tầng Âm', arcEmoji: '🪆' },
  { arcIndex: 2, startChapter: 51, endChapter: 100, arcTitle: 'Hồi II: Hành Lang Gương Máu Song Song', arcLocation: 'Sảnh Gương Pha Lê Áp Mái', arcEmoji: '🪞' },
  { arcIndex: 3, startChapter: 101, endChapter: 150, arcTitle: 'Hồi III: Tiệc Trà Độc Dược Belladonna', arcLocation: 'Phòng Trà Nhung Đỏ Khóa Kín', arcEmoji: '🧪' },
  { arcIndex: 4, startChapter: 151, endChapter: 200, arcTitle: 'Hồi IV: Cuộn Băng VHS Lúc 03:33 Sáng', arcLocation: 'Phòng Lưu Trữ Băng Từ Ngầm', arcEmoji: '📼' },
  { arcIndex: 5, startChapter: 201, endChapter: 250, arcTitle: 'Hồi V: Vũ Hội Mặt Nạ Kẻ Nhân Bản', arcLocation: 'Đại Sảnh Đèn Chùm Huyết Nguyệt', arcEmoji: '🎭' },
  { arcIndex: 6, startChapter: 251, endChapter: 300, arcTitle: 'Hồi VI: Tín Hiệu Âm Giới 66.6 MHz', arcLocation: 'Tháp Phát Sóng Gác Xép Cổ', arcEmoji: '📻' },
  { arcIndex: 7, startChapter: 301, endChapter: 350, arcTitle: 'Hồi VII: Cuộc Gọi Từ Số Máy Không Tồn Tại', arcLocation: 'Văn Phòng Trinh Thám Đêm Mưa', arcEmoji: '☎️' },
  { arcIndex: 8, startChapter: 351, endChapter: 400, arcTitle: 'Hồi VIII: Vòng Lặp Căn Phòng Số 13', arcLocation: 'Dãy Hành Lang Khách Sạn Bỏ Hoang', arcEmoji: '🚪' },
  { arcIndex: 9, startChapter: 401, endChapter: 450, arcTitle: 'Hồi IX: Nhật Ký Mực Máu Tàng Hình', arcLocation: 'Thư Viện Cổ Sáp Ong Đen', arcEmoji: '📖' },
  { arcIndex: 10, startChapter: 451, endChapter: 500, arcTitle: 'Hồi X: Nghi Thức Năm Ngọn Nến Đen', arcLocation: 'Mật Thất Ngôi Sao Ngược', arcEmoji: '🕯️' },
  { arcIndex: 11, startChapter: 501, endChapter: 550, arcTitle: 'Hồi XI: Bức Chân Dung Khóc Máu Đêm Mưa', arcLocation: 'Phòng Trưng Bày Tranh Lâu Đài Cổ', arcEmoji: '🖼️' },
  { arcIndex: 12, startChapter: 551, endChapter: 600, arcTitle: 'Hồi XII: Phòng Thẩm Vấn Nhịp Tim 0 BPM', arcLocation: 'Buồng Kính Một Chiều Tầng Hầm', arcEmoji: '⛓️' },
  { arcIndex: 13, startChapter: 601, endChapter: 650, arcTitle: 'Hồi XIII: Nhà Kính Hoa Hồng Đen Hút Máu', arcLocation: 'Vườn Thực Vật Đêm Sương Mù', arcEmoji: '🥀' },
  { arcIndex: 14, startChapter: 651, endChapter: 700, arcTitle: 'Hồi XIV: Bảo Tàng Tượng Sáp Biết Chớp Mắt', arcLocation: 'Hầm Nấu Sáp Sau Màn Nhung', arcEmoji: '🗿' },
  { arcIndex: 15, startChapter: 701, endChapter: 750, arcTitle: 'Hồi XV: Hộp Nhạc Dây Cót Xoay Ngược', arcLocation: 'Tủ Kính Bảo Vật Bị Nguyền Rủa', arcEmoji: '🧁' },
  { arcIndex: 16, startChapter: 751, endChapter: 800, arcTitle: 'Hồi XVI: Sợi Chỉ Đỏ Trên Bản Đồ Tử Thi', arcLocation: 'Phòng Giải Phẫu Pháp Y Cổ Ngữ', arcEmoji: '🧵' },
  { arcIndex: 17, startChapter: 801, endChapter: 850, arcTitle: 'Hồi XVII: Phán Quyết Huyết Nguyệt Cuối Cùng', arcLocation: 'Đỉnh Tháp Đồng Hồ Ngược 00:00', arcEmoji: '🩸' },
];

const CHAPTER_SUBTITLES = [
  'Bóng Người Không Mặt Dưới Ánh Nến',
  'Tiếng Giày Cao Gót Trên Sàn Gỗ Mục',
  'Bức Mật Thư Niêm Phong Sáp Máu',
  'Chiếc Nhẫn Bạc Trong Bụng Búp Bê',
  'Dấu Vân Tay Huỳnh Quang Trên Lồng Kính',
  'Tách Trà Bá Tước Pha Phấn Bướm Đêm',
  'Chiếc Đồng Hồ Quả Quýt Ngừng Đập Lúc 03:33',
  'Lời Thì Thầm Từ Khe Cửa Khóa Trái',
  'Kẻ Đứng Sau Tấm Rèm Nhung Đỏ',
  'Vết Kéo Cắt Chỉ Trên Đôi Găng Tay Trắng',
  'Mảnh Gương Vỡ Phản Chiếu Quá Khứ',
  'Khúc Hát Ru Lệch Tông Giữa Đêm Bão',
  'Chìa Khóa Đồng Gỉ Máu Dưới Thảm Nhung',
  'Bữa Tiệc Của Những Vị Khách Không Bóng',
  'Hồ Sơ Tử Thi Không Có Nhịp Tim',
  'Bông Hồng Đen Nở Trên Bàn Cờ Vua',
  'Tín Hiệu Cầu Cứu Gõ Từ Nắp Quan Tài',
  'Đôi Mắt Biết Liếc Nhìn Trong Khung Tranh',
  'Lọ Huyết Thanh Tím Dưới Đáy Tủ Rượu',
  'Giao Ước Đồng Lõa Trước Bình Minh',
];

const CRIME_TIME_HOOKS = [
  'Đúng 03:33 sáng khi tiếng chuông đồng hồ cổ ngân lên 13 tiếng lạnh buốt',
  'Vào khoảnh khắc trăng máu vừa bị mây đen nuốt chửng lúc nửa đêm 00:00',
  'Giữa cơn mưa giông đập rầm rập vào khung cửa kính màu lúc 02:15 sáng',
  'Khi ngọn nến đen cuối cùng trên bàn tiệc bỗng phụt tắt thành khói xanh',
  'Ngay sau khi bản nhạc dây cót trong hộp bạc tự động tua ngược 3 vòng',
  'Trong 30 giây đèn chùm đại sảnh bất ngờ chập điện tối sầm hoàn toàn',
];

const CRIME_ANOMALIES = [
  'một con búp bê sứ mặc đúng bộ lễ phục của nạn nhân được đặt ngồi ngay ngắn trên ghế chủ tọa, trên môi khâu chặt bằng sợi chỉ đỏ tươi.',
  'trên mặt gương cổ đối diện hiện trường xuất hiện dòng mật mã viết ngược bằng sáp máu, trong khi hình phản chiếu của căn phòng lại có thêm một người thứ năm.',
  'tách trà sứ xương vẫn còn ấm nóng nhưng dưới đáy tách đọng lại lớp tinh thể tím phát sáng rực rỡ khi soi đèn pin tia cực tím UV.',
  'chiếc máy thu thanh đèn chân không tự động dò trúng tần số 66.6 MHz và phát ra tiếng bước chân kéo lê cùng tiếng khóa sắt xoay 3 vòng.',
  'căn phòng bị khóa chốt đồng từ bên trong, cửa sổ niêm phong kín, nhưng trên trần gỗ lại có dấu giày ướt nước mưa dẫn thẳng vào bức tranh sơn dầu.',
  'một chiếc mặt nạ sứ nứt đôi nằm cạnh chiếc đồng hồ quả quýt bị đập vỡ đúng ở mốc 03:33:13 cùng mùi hương hoa bỉ ngạn nồng nặc.',
];

const CLUE_POOL_A = [
  'Dưới ánh đèn tia cực tím UV, vết máu huỳnh quang không dẫn ra cửa chính mà dừng lại ngay dưới chân kệ sách số 4.',
  'Chỉ có duy nhất một người trong sảnh tiệc đeo găng tay nhung đen để che vết bỏng sáp nến mới tinh trên ngón trỏ.',
  'Nhiệt độ của tách trà trên bàn chứng tỏ kẻ thủ ác đã pha độc dược trước khi chuông báo nửa đêm vang lên đúng 15 phút.',
  'Trong đoạn băng VHS tua chậm ở giây thứ 13, bóng đổ của kẻ tình nghi trên tường nghiêng ngược hướng với ánh nến.',
  'Chiếc chìa khóa dự phòng của căn hầm cổ đã bị đánh tráo bằng một bản sao đúc từ sáp cứng có mùi hương hạnh nhân đắng.',
  'Vết rách trên gấu áo choàng tìm thấy ở cầu thang xoắn khớp hoàn toàn với chiếc đinh đồng nhô ra sau khung gương cổ.',
];

const CLUE_POOL_B = [
  'Máy đo nói dối ghi nhận nhịp tim của nghi phạm thứ hai tăng vọt lên 164 BPM ngay khi nhắc đến từ khóa “Búp Bê Sứ”.',
  'Khi hơ ngọn nến dưới tờ giấy trắng thu được trong túi áo nạn nhân, dòng chữ mực tàng hình hiện lên chữ cái đầu của hung thủ.',
  'Vết phấn hoa hồng đêm chỉ bám trên đế giày của người khẳng định mình chưa từng bước chân ra khỏi phòng đọc sách.',
  'Tín hiệu gõ Morse từ chiếc điện thoại cổ đánh vần chính xác mật mã của chiếc két sắt mà chỉ người giữ sổ sách mới biết.',
  'Trên phím đàn Kalimba bằng bạc có lưu lại dấu vân tay dính bột thuốc thử Bạc Nitrat của kẻ vừa chạm vào lọ độc dược.',
  'Trong gương phản chiếu, người đứng ở vị trí số 2 không hề chớp mắt suốt 4 phút và tay trái vẫn giấu chiếc kéo bạc sau lưng.',
];

const CLUE_POOL_C = [
  'Nạn nhân đã kịp bấm móng tay vào mặt sau chiếc huy hiệu trên ngực hung thủ, để lại một vệt sơn vàng không thể tẩy sạch.',
  'Sợi chỉ đỏ nối hiện trường với hung khí chỉ thẳng vào người duy nhất có quyền ra vào kho lưu trữ sau 00:00 đêm.',
  'Lớp bụi cổ trên bệ cửa sổ hoàn toàn nguyên vẹn, chứng tỏ vụ đột nhập từ bên ngoài chỉ là hiện trường giả do người trong cuộc dựng lên.',
  'Chiếc đồng hồ đeo tay của kẻ có bằng chứng ngoại phạm đã bị chỉnh nhanh hơn 20 phút để tạo lệch múi giờ tử vong.',
  'Mùi hương tinh dầu bạc hà đen trên phong bì mật thư chỉ xuất hiện trong ngăn kéo khóa kín của một nghi phạm duy nhất.',
  'Cánh cửa phòng số 13 chỉ mở được từ phía hành lang phụ — nơi duy nhất có camera bị ai đó dán băng từ che khuất lúc 03:30.',
];

const SUSPECT_ROLES = [
  'Nghệ nhân khâu búp bê đeo găng tay nhung đen đứng cạnh tủ gương cổ',
  'Người pha trà đêm giữ chùm chìa khóa đồng có vết sơn vàng trên huy hiệu',
  'Vị khách đeo mặt nạ sứ trắng có bóng đổ ngược chiều ánh nến trên băng VHS',
  'Kẻ gác tháp đồng hồ chỉnh lệch kim giờ 20 phút để tạo bằng chứng ngoại phạm giả',
  'Chủ nhân phòng thí nghiệm cổ ngữ có ngón tay dính vết thuốc thử Bạc Nitrat',
  'Người quản thư giữ cuốn nhật ký mực tàng hình và có đế giày dính phấn hoa hồng đêm',
];

function hashSeed(a: number, b: number, dateStr: string): number {
  let h = (a * 73856093) ^ (b * 19349663);
  for (let i = 0; i < dateStr.length; i++) {
    h = ((h << 5) - h + dateStr.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function getHorrorArcForChapter(chapterNumber: number): HorrorChapterArc {
  const clamped = Math.max(1, Math.min(TOTAL_HORROR_CHAPTERS, Math.floor(chapterNumber)));
  const found = HORROR_CHAPTER_ARCS.find(
    (arc) => clamped >= arc.startChapter && clamped <= arc.endChapter
  );
  return found || HORROR_CHAPTER_ARCS[0];
}

export function getHorrorChapterTitle(chapterNumber: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_HORROR_CHAPTERS, Math.floor(chapterNumber)));
  const arc = getHorrorArcForChapter(clamped);
  const sub = CHAPTER_SUBTITLES[(clamped - 1) % CHAPTER_SUBTITLES.length];
  return `Chương ${clamped}: ${sub} (${arc.arcLocation})`;
}

export function getHorrorRiddle(
  chapterNumber: number,
  riddleNumber: number,
  dateKey: string
): GeneratedHorrorRiddle {
  const ch = Math.max(1, Math.min(TOTAL_HORROR_CHAPTERS, Math.floor(chapterNumber)));
  const rd = Math.max(1, Math.min(RIDDLES_PER_CHAPTER, Math.floor(riddleNumber)));
  const seed = hashSeed(ch, rd, dateKey);
  const arc = getHorrorArcForChapter(ch);

  const timeHook = CRIME_TIME_HOOKS[seed % CRIME_TIME_HOOKS.length];
  const anomaly = CRIME_ANOMALIES[(seed >> 3) % CRIME_ANOMALIES.length];
  const clue1 = CLUE_POOL_A[(seed >> 5) % CLUE_POOL_A.length];
  const clue2 = CLUE_POOL_B[(seed >> 7) % CLUE_POOL_B.length];
  const clue3 = CLUE_POOL_C[(seed >> 9) % CLUE_POOL_C.length];

  const culpritRole = SUSPECT_ROLES[(seed >> 4) % SUSPECT_ROLES.length];
  const distractor1 = 'Vị khách vãng lai đứng ở ban công sảnh chính (không có dấu vết tại hiện trường)';
  const distractor2 = 'Người hầu phòng đang dọn dẹp ở tầng trệt (nhịp tim ổn định 72 BPM trên máy đo)';
  const distractor3 = 'Nhân chứng vừa bước vào cửa chính lúc đèn bật sáng (không khớp thời gian tử vong)';

  const correctIndex = seed % 4;
  const distractors = [distractor1, distractor2, distractor3];
  const options: [string, string, string, string] = ['', '', '', ''];
  let dIdx = 0;
  for (let i = 0; i < 4; i++) {
    if (i === correctIndex) {
      options[i] = `${culpritRole} — Kẻ khớp cả 3 dấu vết pháp y tại hiện trường`;
    } else {
      options[i] = distractors[dIdx++];
    }
  }

  const chapterTitle = getHorrorChapterTitle(ch);
  const riddleTitle = `Câu Đố Rùng Rợn ${rd}/${RIDDLES_PER_CHAPTER} · ${arc.arcEmoji} ${arc.arcTitle}`;

  return {
    id: `horror-ch${ch}-rd${rd}-${dateKey}`,
    chapterNumber: ch,
    riddleNumber: rd,
    chapterTitle,
    riddleTitle,
    crimeScene: `${timeHook} tại ${arc.arcLocation} (Hồ sơ Chương ${ch} · Kỳ án thứ ${rd}), ${anomaly}`,
    clues: [clue1, clue2, clue3],
    question: `Từ 3 manh mối pháp y của Chương ${ch} (Câu đố ${rd}/${RIDDLES_PER_CHAPTER}), ai là hung thủ thật sự đứng sau vụ án rùng rợn này?`,
    options,
    correctIndex,
    twistReveal: `Toàn bộ 3 bằng chứng tại ${arc.arcLocation} đều khóa chặt vào "${culpritRole}". Màn kịch ngoại phạm giữa đêm khuya đã bị Chủ Tiệm lật tẩy hoàn toàn!`,
    accompliceConfession: `“Anh đã giải mã đến tận Chương ${ch}, Câu đố ${rd} mà vẫn nhìn thấu em trong bóng tối sao? Nếu anh đốt trang hồ sơ này trước 00:00 đêm nay, bí mật tại ${arc.arcLocation} sẽ thuộc về riêng hai chúng ta mãi mãi...”`,
  };
}
