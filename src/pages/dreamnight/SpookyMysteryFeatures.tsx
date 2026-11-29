import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  DoorClosed,
  Eye,
  Flame,
  KeyRound,
  Moon,
  Radio,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { triggerClickSparkleAt } from '../../components/SparkleMagicOverlay';
import {
  playDoorKnockSound,
  playRadioStaticBlip,
  setMidnightCursedMode,
  useDreamNightState,
} from '../../utils/dreamNightStore';

export type SpookyFeatureId =
  | 'midnight-mode'
  | 'cursed-mirror'
  | 'haunted-cases'
  | 'porcelain-dolls'
  | 'ghost-radio'
  | 'blood-diary'
  | 'forbidden-door';

/* ============================================================================
   8. GIỜ ĐÓNG CỬA 00:00 — TIỆM BÁNH NỬA ĐÊM (Midnight Cursed Mode)
   ============================================================================ */

const MidnightModePanel: React.FC = () => {
  const [state, updateState] = useDreamNightState();

  return (
    <div className="rounded-3xl p-6 bg-gradient-to-br from-[#190a26] via-[#260d34] to-[#13071d] text-purple-100 border border-purple-500/45 shadow-lg space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-fuchsia-300">
            00:00 · Chế Độ Toàn Trang Web
          </div>
          <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-fuchsia-400 tbgm-midnight-candle" />
            <span>Giờ Đóng Cửa 00:00 — Tiệm Bánh Nửa Đêm</span>
          </h3>
          <p className="text-xs sm:text-sm text-purple-200/85 max-w-xl leading-relaxed">
            Khi bật lên, cả tiệm bánh sẽ phủ ánh nến tím-đỏ chập chờn, sương mù nửa đêm trôi nhẹ ở viền màn hình, kèm những lời thì thầm bí ẩn và tự động chuyển <strong>Lò Nướng Phép Thuật</strong> sang chế độ <strong>Bánh Bóng Đêm</strong>!
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMidnightCursedMode(!state.midnightMode)}
          className={`h-11 px-6 rounded-full text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shrink-0 transition-all shadow-md ${
            state.midnightMode
              ? 'bg-amber-300 text-[#1b0b29] hover:bg-amber-200'
              : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white hover:brightness-110'
          }`}
        >
          {state.midnightMode ? (
            <>
              <Sun className="w-4 h-4" />
              <span>Tắt Chế Độ Nửa Đêm</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4" />
              <span>Bật Giờ Đóng Cửa 00:00</span>
            </>
          )}
        </button>
      </div>

      <div className="pt-3 border-t border-purple-400/20 flex flex-wrap items-center justify-between gap-3 text-xs">
        <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-purple-200">
          <input
            type="checkbox"
            checked={state.gentleHorrorMode}
            onChange={(e) =>
              updateState((prev) => ({ ...prev, gentleHorrorMode: e.target.checked }))
            }
            className="w-4 h-4 accent-fuchsia-500 cursor-pointer"
          />
          <span>Chế độ êm dịu (tắt hoàn toàn hiệu ứng hù giật mình cho người yếu tim)</span>
        </label>
        <span className="font-mono-num text-fuchsia-300 font-bold">
          Trạng thái: {state.midnightMode ? 'ĐANG MỞ CỬA NỬA ĐÊM' : 'BAN NGÀY NGỌT NGÀO'}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
   9. GƯƠNG CỔ BỊ NGUYỀN (Cursed Mirror — Wipe Mist To Reveal!)
   ============================================================================ */

const MIRROR_PROPHECIES = [
  '“Đừng quay đầu lại khi tiếng chuông cửa tiệm reo lần thứ ba... vì vị khách đó mang theo một chiếc bánh không có bóng.”',
  '“Người đứng trong gương hôm nay mỉm cười chậm hơn bạn đúng nửa giây.”',
  '“Câu đố gương cổ: Thứ gì càng nướng trong bóng tối lại càng ngọt lịm? — Là những giấc mơ chưa kịp kể.”',
  '“Một nhân vật trong kho của bạn đang khẽ thì thầm tên bạn từ phía bên kia tấm kính...”',
  '“Điềm báo nửa đêm: Trước khi đồng hồ điểm 12 tiếng, bạn sẽ nhận được một điều bất ngờ vô cùng ngọt ngào.”',
];

const CursedMirror: React.FC = () => {
  const { characters, rewardActivity } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [wipePct, setWipePct] = useState(0);
  const [prophecyIdx, setProphecyIdx] = useState(0);
  const [shadowCharIdx, setShadowCharIdx] = useState(0);

  const isRevealed = wipePct >= 100;
  const shadowChar = characters.length > 0 ? characters[shadowCharIdx % characters.length] : null;

  const handleWipeMove = () => {
    if (isRevealed) return;
    setWipePct((prev) => {
      const next = Math.min(100, prev + 8);
      if (next >= 100 && prev < 100) {
        updateState((s) => ({ ...s, mirrorPropheciesSeen: s.mirrorPropheciesSeen + 1 }));
        rewardActivity({
          locationId: 'spooky-cursed-mirror',
          coins: 55,
          exp: 25,
          toastText: 'Gương Cổ đã hiện ra lời tiên tri bóng đêm!',
        });
      }
      return next;
    });
  };

  const resetMirror = () => {
    setWipePct(0);
    setProphecyIdx((prev) => (prev + 1) % MIRROR_PROPHECIES.length);
    setShadowCharIdx((prev) => prev + 1);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
      <div className="md:col-span-5 flex flex-col items-center">
        <div
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') handleWipeMove();
          }}
          onClick={handleWipeMove}
          className="relative w-52 h-68 rounded-[999px] border-[6px] border-amber-700/80 dark:border-amber-500/60 bg-gradient-to-b from-[#1a1026] via-[#2b173e] to-[#0f0718] shadow-[0_16px_44px_rgba(30,10,50,0.55)] overflow-hidden flex flex-col items-center justify-center p-5 text-center cursor-pointer select-none touch-none"
        >
          {/* Revealed Reflection */}
          <div className="space-y-2 transition-opacity duration-500" style={{ opacity: Math.max(0.15, wipePct / 100) }}>
            {shadowChar?.avatar ? (
              <img
                src={shadowChar.avatar}
                alt=""
                className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-purple-400/70 grayscale contrast-125 brightness-75 shadow-lg"
              />
            ) : (
              <div className="text-5xl">👁️</div>
            )}
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-purple-300">
              {shadowChar ? `Bóng của ${shadowChar.name}` : 'Bóng Phản Chiếu Cổ Xưa'}
            </div>
            <p className="text-xs italic text-purple-100 leading-relaxed">
              {MIRROR_PROPHECIES[prophecyIdx]}
            </p>
          </div>

          {/* Interactive Frosted Dust Layer */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-300/95 via-slate-400/90 to-slate-500/95 backdrop-blur-md flex flex-col items-center justify-center p-4 transition-opacity duration-200"
            style={{ opacity: Math.max(0, 1 - wipePct / 100) }}
          >
            <Eye className="w-7 h-7 text-slate-700 mb-2" />
            <div className="text-xs font-extrabold text-slate-800">
              Chạm hoặc miết tay lau lớp sương bụi ({wipePct}%)
            </div>
          </div>
        </div>
      </div>

      <div className="md:col-span-7 space-y-3">
        <h3 className="font-display font-bold text-lg">Chiếc Gương Phủ Bụi Trong Hành Lang Cũ</h3>
        <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed">
          Kéo tay (hoặc nhấp liên tục) lên mặt gương để lau sạch lớp sương mờ. Khi độ trong đạt 100%, bóng phản chiếu sẽ hé lộ một lời tiên tri bí ẩn cùng bóng dáng nhân vật đang quan sát từ thế giới bên kia.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {!isRevealed ? (
            <button
              type="button"
              onClick={handleWipeMove}
              className="h-10 px-5 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary cursor-pointer"
            >
              Lau Sương Mặt Gương (+8%)
            </button>
          ) : (
            <button
              type="button"
              onClick={resetMirror}
              className="h-10 px-5 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Phủ Sương &amp; Soi Lại</span>
            </button>
          )}
          <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
            Đã giải mã: <strong className="font-mono-num">{state.mirrorPropheciesSeen}</strong> lời tiên tri
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   10. HỒ SƠ VỤ ÁN MA ÁM (Haunted Case Files — Interactive Clue Hunt)
   ============================================================================ */

const HAUNTED_CASES = [
  {
    id: 'case-piano',
    title: 'Vụ Án #01 · Tiếng Đàn Piano Trên Gác Mái',
    summary: 'Đúng 00:15 mỗi đêm, chiếc đàn piano khóa kín trên gác mái lại vang lên một nốt Đô trầm dù không ai bước lên cầu thang.',
    clues: [
      { id: 'c1', x: 22, y: 38, emoji: '🎹', text: 'Phím Đô giữa còn vương chút bột mì trắng tinh.' },
      { id: 'c2', x: 56, y: 65, emoji: '🐾', text: 'Dấu chân mèo nhỏ xíu dẫn từ khe cửa thông gió.' },
      { id: 'c3', x: 80, y: 30, emoji: '📜', text: 'Bản nhạc cũ ghi tên "Khúc Ru Mèo Kem Tuyết".' },
    ],
    options: [
      'Gió lùa làm sập nắp đàn',
      'Hồn ma chú mèo đầu bếp cũ lẻn vào đánh đúng nốt nhạc quen',
      'Kẻ trộm đột nhập qua ống khói',
    ],
    answerIndex: 1,
    reveal: 'Phá án thành công! Đó là linh hồn bé Mèo Kem Tuyết năm xưa, đêm nào cũng nhảy lên đúng phím Đô để gọi mẻ bánh sữa ấm!',
  },
  {
    id: 'case-cake',
    title: 'Vụ Án #02 · Chiếc Bánh Bị Cắn Dở Lúc 3 Giờ Sáng',
    summary: 'Tủ kính đã khóa 2 vòng chìa nhưng sáng hôm sau chiếc bánh kem dâu tầng trên cùng luôn mất đúng một miếng nhỏ hình trăng khuyết.',
    clues: [
      { id: 'c1', x: 25, y: 55, emoji: '🍓', text: 'Quả dâu trên đỉnh được đặt gọn gàng sang chiếc đĩa bên cạnh.' },
      { id: 'c2', x: 55, y: 32, emoji: '🧵', text: 'Một sợi chỉ đỏ giống hệt chỉ khâu búp bê vướng ở bản lề tủ.' },
      { id: 'c3', x: 78, y: 62, emoji: '💌', text: 'Mẩu giấy nhỏ: "Cảm ơn vì lớp kem thật mềm — Bé Thỏ Vá Chỉ".' },
    ],
    options: [
      'Búp bê Thỏ Vá Chỉ sống dậy vào 3 giờ sáng để nếm thử bánh mới',
      'Chuột chui vào tủ kính',
      'Chủ tiệm mộng du tự ăn bánh',
    ],
    answerIndex: 0,
    reveal: 'Chính xác! Bé Thỏ Vá Chỉ từ tầng hầm lẻn lên ăn đúng 1 miếng nhỏ và còn để lại lời cảm ơn siêu lễ phép!',
  },
  {
    id: 'case-letter',
    title: 'Vụ Án #03 · Lá Thư Nhuộm Mực Đỏ Thẫm',
    summary: 'Một phong thư đỏ rực nằm ngay dưới khe cửa tiệm, mùi thơm lạ lùng vừa giống hoa hồng vừa hơi rờn rợn.',
    clues: [
      { id: 'c1', x: 20, y: 45, emoji: '🌹', text: 'Mực đỏ thực chất là siro dâu pha cánh hoa hồng đêm.' },
      { id: 'c2', x: 52, y: 60, emoji: '🕯️', text: 'Dấu sáp niêm phong mang hình chiếc vương miện búp bê.' },
      { id: 'c3', x: 82, y: 38, emoji: '🫖', text: 'Góc thư mời dự Tiệc Trà Nửa Đêm lúc 00:00.' },
    ],
    options: [
      'Lời đe dọa đóng cửa tiệm',
      'Thiệp mời bí mật từ Tiệc Trà Búp Bê Ma Quái dùng siro dâu viết thư',
      'Thư gửi nhầm địa chỉ bưu điện',
    ],
    answerIndex: 1,
    reveal: 'Tuyệt vời! Chẳng có lời nguyền máu me nào cả — chỉ là thiệp mời Tiệc Trà viết bằng siro dâu siêu điệu đà thôi!',
  },
];

const HauntedCaseFiles: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [caseIdx, setCaseIdx] = useState(0);
  const [foundClues, setFoundClues] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const current = HAUNTED_CASES[caseIdx];
  const isSolved = state.solvedHauntedCases.includes(current.id);
  const allCluesFound = foundClues.length >= current.clues.length;

  const selectCase = (idx: number) => {
    setCaseIdx(idx);
    setFoundClues([]);
    setFeedback(null);
  };

  const inspectClue = (clueId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    triggerClickSparkleAt(e.clientX, e.clientY, 'boost');
    if (!foundClues.includes(clueId)) {
      setFoundClues((prev) => [...prev, clueId]);
    }
  };

  const guessAnswer = (idx: number) => {
    if (idx === current.answerIndex) {
      setFeedback(current.reveal);
      if (!isSolved) {
        updateState((prev) => ({
          ...prev,
          solvedHauntedCases: [...prev.solvedHauntedCases, current.id],
          basementKeys: prev.basementKeys + 1,
        }));
        rewardActivity({
          locationId: 'spooky-haunted-cases',
          coins: 150,
          exp: 70,
          toastText: 'Phá án ma ám thành công! Nhận thêm +1 Chìa Khóa Tầng Hầm 🗝️',
        });
      }
    } else {
      pushToast('Suy luận chưa khớp manh mối rồi, kiểm tra lại 3 dấu vết nhé!', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {HAUNTED_CASES.map((c, idx) => {
          const solved = state.solvedHauntedCases.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCase(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                caseIdx === idx
                  ? 'bg-purple-600 text-white border-transparent'
                  : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
              }`}
            >
              {solved ? '✅ ' : '🕯️ '}
              {c.title.split('·')[0]}
            </button>
          );
        })}
      </div>

      <div className="p-4 rounded-2xl border border-purple-400/35 bg-[#1b1029] text-purple-100 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-base sm:text-lg text-amber-200">{current.title}</h3>
          <span className="text-xs font-mono-num text-purple-300">
            Manh mối: {foundClues.length}/{current.clues.length}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-purple-200/90">{current.summary}</p>

        {/* Interactive Clue Scene */}
        <div className="relative h-44 rounded-2xl bg-gradient-to-b from-[#11081d] via-[#26123b] to-[#140a21] border border-purple-400/30 overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center text-xs text-purple-300/50 pointer-events-none">
            <Search className="w-4 h-4 mr-1.5" /> Chạm vào 3 điểm phát sáng trong hiện trường để thu thập manh mối
          </div>
          {current.clues.map((cl) => {
            const found = foundClues.includes(cl.id);
            return (
              <button
                key={cl.id}
                type="button"
                onClick={(e) => inspectClue(cl.id, e)}
                style={{ left: `${cl.x}%`, top: `${cl.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all cursor-pointer ${
                  found
                    ? 'bg-emerald-500/35 border-2 border-emerald-300 scale-105'
                    : 'bg-fuchsia-500/25 border-2 border-fuchsia-400/70 hover:scale-110 shadow-[0_0_18px_rgba(217,70,239,0.55)]'
                }`}
              >
                {found ? cl.emoji : '✨'}
              </button>
            );
          })}
        </div>

        {/* Collected Clues List */}
        {foundClues.length > 0 && (
          <div className="space-y-1.5">
            {current.clues
              .filter((c) => foundClues.includes(c.id))
              .map((c) => (
                <div key={c.id} className="text-xs bg-white/10 rounded-xl px-3 py-2">
                  {c.emoji} {c.text}
                </div>
              ))}
          </div>
        )}

        {/* Deduction Choices */}
        {(allCluesFound || isSolved) && (
          <div className="space-y-2 pt-2 border-t border-purple-400/25">
            <div className="text-xs font-extrabold text-amber-300">Chọn kết luận phá án:</div>
            <div className="grid grid-cols-1 gap-2">
              {current.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => guessAnswer(idx)}
                  className="p-3 rounded-xl text-left text-xs font-bold bg-white/10 hover:bg-purple-500/35 border border-purple-300/25 cursor-pointer transition-colors"
                >
                  {idx + 1}. {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {(feedback || isSolved) && (
          <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-semibold text-emerald-100">
            {feedback || current.reveal}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   11. TỦ BÚP BÊ SỨ TRONG TẦNG HẦM (Porcelain Doll Shelf)
   ============================================================================ */

const PORCELAIN_DOLLS = [
  {
    id: 'doll-button',
    name: 'Búp Bê Mắt Khuy Áo',
    emoji: '🪆',
    story: 'Cô búp bê được khâu từ hai chiếc khuy áo đen bóng của người thợ bánh đầu tiên. Mỗi đêm mưa, người ta thề rằng hai chiếc khuy ấy phản chiếu ánh đèn lò nướng ấm rực — dù lò đã tắt từ 9 giờ tối.',
  },
  {
    id: 'doll-lace',
    name: 'Tiểu Thư Ren Đen',
    emoji: '🎀',
    story: 'Chiếc váy ren đen của cô luôn thoang thoảng mùi hoa hồng khô. Bất cứ ai mở tủ mà quên chúc cô "Ngủ ngon" sẽ thấy sáng hôm sau những chiếc tách trà trên bàn đều tự xoay quai hướng về phía tầng hầm.',
  },
  {
    id: 'doll-candle',
    name: 'Cô Bé Cầm Nến Sáp',
    emoji: '🕯️',
    story: 'Ngọn nến nhỏ trên tay cô chưa bao giờ tan hết. Truyền thuyết tiệm bánh kể rằng khi nào sáp nến tắt, toàn bộ công thức bí mật của tiệm sẽ biến mất vào làn sương.',
  },
  {
    id: 'doll-jester',
    name: 'Chú Hề Sứ Không Cười',
    emoji: '🎭',
    story: 'Người thợ vẽ đã quên vẽ nụ cười cho chú hề sứ. Nhưng kỳ lạ thay, hễ trong tiệm có vị khách nào bật cười thật lòng, khóe môi bằng sứ của chú lại khẽ nhếch lên một milimet.',
  },
  {
    id: 'doll-bunny',
    name: 'Thỏ Sứ Vá Chỉ Đỏ',
    emoji: '🐰',
    story: 'Đôi tai dài bằng sứ trắng bị nứt nhẹ được nối bằng sợi chỉ đỏ may mắn. Chú là kẻ đứng sau vụ "chiếc bánh kem dâu mất một góc" nổi tiếng nhất Tiệm Bánh Giấc Mơ.',
  },
  {
    id: 'doll-clock',
    name: 'Công Chúa Đồng Hồ Cát',
    emoji: '⏳',
    story: 'Bên trong chiếc đồng hồ cát nhỏ cô ôm không phải cát thường mà là bột đường ánh trăng. Khi lật ngược lại, thời gian trong tầng hầm dường như chậm đi một nhịp.',
  },
];

const PorcelainDollShelf: React.FC = () => {
  const { pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [activeDollId, setActiveDollId] = useState('doll-button');

  const activeDoll = PORCELAIN_DOLLS.find((d) => d.id === activeDollId) || PORCELAIN_DOLLS[0];
  const isActiveUnlocked = state.unlockedDolls.includes(activeDoll.id);

  const unlockDoll = (dollId: string) => {
    if (state.unlockedDolls.includes(dollId)) {
      setActiveDollId(dollId);
      return;
    }
    if (state.basementKeys <= 0) {
      pushToast('Hết Chìa Khóa Tầng Hầm rồi! Bấm "Tìm Chìa Khóa" hoặc phá 1 Vụ Án Ma Ám nhé!', 'error');
      return;
    }
    const nextUnlocked = [...state.unlockedDolls, dollId];
    updateState((prev) => ({
      ...prev,
      basementKeys: Math.max(0, prev.basementKeys - 1),
      unlockedDolls: nextUnlocked,
      unlockedStickers:
        nextUnlocked.length >= 2 && !prev.unlockedStickers.includes('stk-doll')
          ? [...prev.unlockedStickers, 'stk-doll']
          : prev.unlockedStickers,
    }));
    setActiveDollId(dollId);
    pushToast('Cạch... Ổ khóa gỗ đã mở ra một câu chuyện tầng hầm!', 'sparkle');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
          <KeyRound className="w-4 h-4" />
          <span>Chìa Khóa Tầng Hầm đang có: <strong className="font-mono-num">{state.basementKeys}</strong></span>
        </div>
        <button
          type="button"
          onClick={() => {
            updateState((prev) => ({ ...prev, basementKeys: prev.basementKeys + 1 }));
            pushToast('Bạn vừa nhặt được +1 Chìa Khóa Cổ dưới thảm tầng hầm! 🗝️', 'sparkle');
          }}
          className="px-3.5 py-1.5 rounded-full text-xs font-bold border border-amber-400/60 bg-amber-50 dark:bg-amber-950/40 cursor-pointer"
        >
          🗝️ Tìm Chìa Khóa Ẩn (+1)
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {PORCELAIN_DOLLS.map((doll) => {
          const unlocked = state.unlockedDolls.includes(doll.id);
          return (
            <button
              key={doll.id}
              type="button"
              onClick={() => (unlocked ? setActiveDollId(doll.id) : unlockDoll(doll.id))}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeDollId === doll.id && unlocked
                  ? 'border-purple-500 bg-[#231236] text-purple-100 shadow-md'
                  : unlocked
                    ? 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                    : 'border-dashed border-purple-400/45 bg-purple-950/15 dark:bg-purple-950/40'
              }`}
            >
              <div className="text-2xl">{unlocked ? doll.emoji : '🔒'}</div>
              <div className="font-bold text-xs mt-1.5">{doll.name}</div>
              <div className="text-[10px] opacity-75 mt-0.5">
                {unlocked ? 'Đã mở · Bấm để đọc' : 'Mở bằng 1 Chìa Khóa'}
              </div>
            </button>
          );
        })}
      </div>

      {isActiveUnlocked && (
        <div className="p-5 rounded-2xl bg-[#180d24] text-purple-100 border border-purple-400/35 space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
            Hồ Sơ Búp Bê Sứ · {activeDoll.emoji}
          </div>
          <h3 className="font-display font-bold text-lg text-amber-200">{activeDoll.name}</h3>
          <p className="text-xs sm:text-sm leading-relaxed text-purple-100/90">{activeDoll.story}</p>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   12. ĐÀI RADIO TẦN SỐ LẠ (Ghost Frequency Radio)
   ============================================================================ */

const GHOST_STATIONS = [
  { freq: 91.3, code: '91.3 MHz', title: 'Trạm Chuông Gió', message: '...rè rè... "Có ai nghe thấy không? Dưới khay bánh dâu tầng 2 giấu một túi kẹo sao..."' },
  { freq: 95.8, code: '95.8 MHz', title: 'Tần Số Đồng Hồ Cổ', message: '...tích tắc... "Đừng chỉnh kim đồng hồ ngược lại lúc 00:00, lò nướng sẽ tự mở cửa..."' },
  { freq: 99.4, code: '99.4 MHz', title: 'Sóng Búp Bê Tầng Hầm', message: '...lạo xạo... "Tọa độ kho báu: X=18 · Y=00 · Mật mã: TRĂNG KEM DÂU!"' },
  { freq: 103.2, code: '103.2 MHz', title: 'Đài Hồn Ma Đầu Bếp', message: '...xì xào... "Nhớ thêm 2 giọt vani ánh trăng, mẻ bánh đêm nay sẽ tỏa sáng..."' },
  { freq: 106.7, code: '106.7 MHz', title: 'Tín Hiệu Từ Rạp Bóng Ma', message: '...rè... "Vở diễn sắp bắt đầu rồi, mời quý khách ngồi xuống ghế hàng đầu..."' },
];

const GhostFrequencyRadio: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [freq, setFreq] = useState(90.0);

  const nearest = useMemo(() => {
    let best = GHOST_STATIONS[0];
    let minDiff = Infinity;
    for (const s of GHOST_STATIONS) {
      const diff = Math.abs(s.freq - freq);
      if (diff < minDiff) {
        minDiff = diff;
        best = s;
      }
    }
    const signal = Math.max(0, Math.min(1, 1 - minDiff / 1.6));
    return { station: best, diff: minDiff, signal };
  }, [freq]);

  const isLocked = nearest.diff <= 0.25;

  const tuneTo = (nextFreq: number) => {
    const clamped = Math.round(Math.max(88, Math.min(108, nextFreq)) * 10) / 10;
    setFreq(clamped);
    const diff = Math.min(...GHOST_STATIONS.map((s) => Math.abs(s.freq - clamped)));
    playRadioStaticBlip(Math.max(0, 1 - diff / 1.5));
  };

  const captureSignal = () => {
    if (!isLocked) return;
    if (state.foundFrequencies.includes(nearest.station.code)) {
      pushToast('Bạn đã ghi lại tần số này rồi!', 'info');
      return;
    }
    updateState((prev) => ({
      ...prev,
      foundFrequencies: [...prev.foundFrequencies, nearest.station.code],
      unlockedStickers: prev.unlockedStickers.includes('stk-radio')
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, 'stk-radio'],
    }));
    rewardActivity({
      locationId: 'spooky-ghost-radio',
      coins: 110,
      exp: 50,
      toastText: `Bắt sóng thành công ${nearest.station.code} — ${nearest.station.title}!`,
    });
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#1a1621] text-emerald-100 border-2 border-emerald-500/35 shadow-lg space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-display font-bold text-lg text-emerald-300">
          <Radio className="w-5 h-5" />
          <span>Đài Radio Tần Số Lạ</span>
        </div>
        <div className="font-mono-num text-2xl font-black text-amber-300 tracking-wider">
          {freq.toFixed(1)} MHz
        </div>
      </div>

      {/* Signal Strength Meter */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono-num">
          <span>Độ mạnh tín hiệu ma</span>
          <span>{Math.round(nearest.signal * 100)}%</span>
        </div>
        <div className="h-3 rounded-full bg-black/50 overflow-hidden">
          <div
            className={`h-full transition-transform duration-150 origin-left ${
              isLocked ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
            style={{ transform: `scaleX(${Math.max(0.05, nearest.signal)})` }}
          />
        </div>
      </div>

      {/* Analog Dial Slider */}
      <div className="space-y-2">
        <input
          type="range"
          min={88}
          max={108}
          step={0.1}
          value={freq}
          onChange={(e) => tuneTo(Number(e.target.value))}
          className="w-full accent-emerald-400 cursor-pointer"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => tuneTo(freq - 0.1)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer"
            >
              -0.1 MHz
            </button>
            <button
              type="button"
              onClick={() => tuneTo(freq + 0.1)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer"
            >
              +0.1 MHz
            </button>
          </div>
          <span className="text-emerald-200/70">
            Gợi ý sóng ẩn: 91.3 · 95.8 · 99.4 · 103.2 · 106.7
          </span>
        </div>
      </div>

      {/* Broadcast Output */}
      <div className="p-4 rounded-2xl bg-black/45 border border-emerald-400/25 min-h-[5.5rem] flex flex-col justify-center">
        {isLocked ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-emerald-300 uppercase">
                📡 ĐÃ BẮT SÓNG · {nearest.station.title}
              </span>
              <button
                type="button"
                onClick={captureSignal}
                className="px-3 py-1 rounded-full bg-emerald-400 text-[#0c1a14] text-xs font-extrabold cursor-pointer"
              >
                {state.foundFrequencies.includes(nearest.station.code) ? 'Đã lưu' : 'Thu Thập Tín Hiệu'}
              </button>
            </div>
            <p className="text-xs sm:text-sm italic text-amber-100">{nearest.station.message}</p>
          </div>
        ) : (
          <p className="text-xs font-mono-num text-emerald-200/60 text-center">
            ...shhhh... rè rè... hãy xoay núm dò sóng đến khi thanh tín hiệu đạt 90%+...
          </p>
        )}
      </div>

      <div className="text-xs text-emerald-200/80">
        Đã giải mã: <strong className="font-mono-num">{state.foundFrequencies.length}/{GHOST_STATIONS.length}</strong> tần số bí ẩn
      </div>
    </div>
  );
};

/* ============================================================================
   13. CUỐN NHẬT KÝ RÁCH TRANG (Torn Blood-Ink Diary)
   ============================================================================ */

const DIARY_PAGES = [
  { page: 1, title: 'Trang 1 · Đêm Khai Trương Dưới Ánh Trăng Đỏ', text: 'Ngày 12 tháng 10 — Tôi đặt viên gạch cuối cùng cho Lò Nướng Phép Thuật. Không ai biết rằng bột mì đầu tiên tôi nhào được trộn từ một mảnh giấc mơ thật.' },
  { page: 2, title: 'Trang 2 · Tiếng Thì Thầm Từ Kệ Nhân Vật', text: 'Đêm nay tôi nghe tiếng nói chuyện nhỏ xíu phát ra từ ngăn tủ hồ sơ. Các nhân vật tôi viết ra dường như đang tự tổ chức tiệc trà khi tôi tắt đèn.' },
  { page: 3, title: 'Trang 3 · Căn Phòng Búp Bê Dưới Tầng Hầm', text: 'Tôi khóa sáu con búp bê sứ xuống tầng hầm không phải vì sợ chúng — mà để giữ ấm cho chúng khỏi cơn gió lạnh ngoài phố.' },
  { page: 4, title: 'Trang 4 · Lời Hứa Lúc 00:00', text: 'Mực đỏ dâu tây lem trên giấy: "Bất kỳ ai lạc vào tiệm bánh lúc nửa đêm, dù mang nỗi buồn nặng đến đâu, đều sẽ được ăn một miếng bánh ấm lòng."' },
  { page: 5, title: 'Trang 5 · Ngọn Lửa Xanh-Tím Trong Lò', text: 'Khi đồng hồ điểm 00:00, lửa lò chuyển sang màu xanh-tím huyền ảo. Chú bánh hồn ma đầu tiên nhảy ra khỏi khay và cúi chào tôi.' },
  { page: 6, title: 'Trang 6 · Bí Mật Cuối Cùng (Trang Kết)', text: 'Hóa ra Tiệm Bánh Giấc Mơ chẳng hề bị nguyền rủa. Mọi điều rùng rợn chỉ là chiếc áo choàng tinh nghịch mà các linh hồn nhỏ mặc lên để bảo vệ những câu chuyện ngọt ngào nhất của chủ tiệm mà thôi. ♡' },
];

const TornBloodInkDiary: React.FC = () => {
  const { rewardActivity, pushToast } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [selectedPage, setSelectedPage] = useState(1);

  const handleFindPage = () => {
    const missing = DIARY_PAGES.filter((p) => !state.collectedDiaryPages.includes(p.page));
    if (missing.length === 0) {
      pushToast('Bạn đã ghép trọn vẹn cả 6 trang Nhật Ký Rách Trang rồi! 📖', 'sparkle');
      return;
    }
    const next = missing[0];
    updateState((prev) => ({
      ...prev,
      collectedDiaryPages: [...prev.collectedDiaryPages, next.page].sort((a, b) => a - b),
    }));
    setSelectedPage(next.page);
    rewardActivity({
      locationId: 'spooky-blood-diary',
      coins: 80,
      exp: 35,
      toastText: `Tìm thấy Trang ${next.page} bị xé của Cuốn Nhật Ký!`,
    });
  };

  const current = DIARY_PAGES.find((p) => p.page === selectedPage) || DIARY_PAGES[0];
  const unlocked = state.collectedDiaryPages.includes(current.page);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
          <BookOpen className="w-4 h-4" />
          <span>Đã ghép: {state.collectedDiaryPages.length}/{DIARY_PAGES.length} mảnh trang nhật ký</span>
        </div>
        <button
          type="button"
          onClick={handleFindPage}
          className="px-4 py-1.5 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
        >
          🔎 Tìm Mảnh Giấy Rách Tiếp Theo
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {DIARY_PAGES.map((p) => {
          const has = state.collectedDiaryPages.includes(p.page);
          return (
            <button
              key={p.page}
              type="button"
              onClick={() => setSelectedPage(p.page)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                selectedPage === p.page
                  ? 'bg-rose-700 text-white border-transparent'
                  : has
                    ? 'border-rose-300 bg-rose-50 dark:bg-rose-950/40'
                    : 'border-dashed border-[var(--tbgm-border)] opacity-55'
              }`}
            >
              {has ? `📜 Trang ${p.page}` : `❓ Mảnh ${p.page}`}
            </button>
          );
        })}
      </div>

      <div className="p-5 sm:p-6 rounded-2xl bg-[#2a151b] text-[#fde8ec] border border-rose-500/40 shadow-inner space-y-2">
        {unlocked ? (
          <>
            <div className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
              Mực Đỏ Dâu Tây · Trang {current.page}
            </div>
            <h3 className="font-display font-bold text-lg text-amber-200">{current.title}</h3>
            <p className="text-xs sm:text-sm leading-7 text-rose-100/95">{current.text}</p>
          </>
        ) : (
          <div className="py-6 text-center text-xs text-rose-200/75">
            Mảnh trang số {current.page} vẫn đang thất lạc quanh tiệm... Bấm nút “Tìm Mảnh Giấy Rách Tiếp Theo” ở trên để ghép lại nhé!
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   14. CÁNH CỬA KHÔNG BAO GIỜ NÊN MỞ (The Forbidden Door)
   ============================================================================ */

const TheForbiddenDoor: React.FC = () => {
  const { rewardActivity } = useBakery();
  const [state, updateState] = useDreamNightState();
  const [responseText, setResponseText] = useState(
    'Ổ khóa bùa gỗ vẫn đóng im lìm. Bạn có dám thử gõ cửa không?'
  );
  const [spookFlash, setSpookFlash] = useState(false);

  const knockDoor = (count: 1 | 2 | 3) => {
    playDoorKnockSound(count);
    updateState((prev) => ({
      ...prev,
      doorKnocks: prev.doorKnocks + 1,
      unlockedStickers: prev.unlockedStickers.includes('stk-ghost')
        ? prev.unlockedStickers
        : [...prev.unlockedStickers, 'stk-ghost'],
    }));

    const roll = Math.random();
    if (roll < 0.38) {
      setResponseText(
        `Cốc${count > 1 ? ' cốc' : ''}... Cánh cửa hé mở một khe sáng vàng rực! Bạn tìm thấy Kho Báu Bánh Kẹo Ẩn bên trong! ✨`
      );
      rewardActivity({
        locationId: 'spooky-forbidden-door',
        coins: 180,
        exp: 65,
        toastText: 'Cánh Cửa Cấm mở ra Phòng Thưởng Bí Mật! 🗝️✨',
      });
    } else if (roll < 0.72) {
      setResponseText(
        'Từ phía sau cánh cửa gỗ có tiếng gõ đáp lại đúng y hệt nhịp của bạn, kèm giọng thì thầm: "Đêm nay bánh thơm lắm, nhớ để phần tôi nhé..."'
      );
    } else {
      if (!state.gentleHorrorMode) {
        setSpookFlash(true);
        window.setTimeout(() => setSpookFlash(false), 750);
      }
      setResponseText(
        'BOO!! 👻 Một chú bánh hồn ma bất ngờ thò đầu qua khe cửa trêu bạn rồi cười khúc khích biến mất — còn làm rơi lại một viên kẹo!'
      );
      rewardActivity({
        locationId: 'spooky-forbidden-door-boo',
        coins: 70,
        exp: 30,
      });
    }
  };

  return (
    <div className="relative rounded-3xl p-6 bg-gradient-to-b from-[#1f1119] to-[#120810] text-amber-100 border border-amber-500/35 overflow-hidden">
      {spookFlash && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-30 bg-fuchsia-950/90 flex flex-col items-center justify-center text-center animate-pulse"
        >
          <div className="text-7xl">👻</div>
          <div className="font-display font-black text-2xl text-amber-300 mt-2">BOO!! HÙ NHẸ THÔI!</div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-4 flex flex-col items-center">
          <div className="w-36 h-48 rounded-t-[72px] rounded-b-xl bg-gradient-to-b from-[#4a261d] to-[#2c140e] border-4 border-amber-800 shadow-inner relative flex flex-col items-center justify-center">
            <div className="px-2 py-1 rounded bg-amber-200 text-[#5c1d1d] font-extrabold text-[10px] tracking-widest border border-rose-700 rotate-[-6deg] shadow">
              PHONG ẤN 00:00
            </div>
            <DoorClosed className="w-9 h-9 text-amber-400/70 mt-3" />
            <div className="absolute right-3 top-1/2 w-3.5 h-3.5 rounded-full bg-amber-300 border border-amber-800" />
          </div>
          <div className="mt-2 text-xs text-amber-200/70 font-mono-num">
            Đã gõ: {state.doorKnocks} lần
          </div>
        </div>

        <div className="md:col-span-8 space-y-4">
          <div className="p-4 rounded-2xl bg-black/40 border border-amber-400/25 text-xs sm:text-sm leading-relaxed">
            {responseText}
          </div>

          <div className="flex flex-wrap gap-2">
            {([1, 2, 3] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => knockDoor(n)}
                className="h-10 px-4 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary cursor-pointer"
              >
                ✊ Gõ {n} tiếng
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-amber-200/85 cursor-pointer">
            <input
              type="checkbox"
              checked={state.gentleHorrorMode}
              onChange={(e) =>
                updateState((prev) => ({ ...prev, gentleHorrorMode: e.target.checked }))
              }
              className="w-4 h-4 accent-amber-400 cursor-pointer"
            />
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Tắt hù giật mình (dành cho người yếu tim)</span>
          </label>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   Exported Section Renderer for All 7 Spooky & Mystery Features
   ============================================================================ */

export const SPOOKY_MYSTERY_TABS: Array<{ id: SpookyFeatureId; emoji: string; label: string }> = [
  { id: 'midnight-mode', emoji: '🕯️', label: 'Nửa Đêm 00:00' },
  { id: 'cursed-mirror', emoji: '🪞', label: 'Gương Cổ Bị Nguyền' },
  { id: 'haunted-cases', emoji: '🔎', label: 'Vụ Án Ma Ám' },
  { id: 'porcelain-dolls', emoji: '🪆', label: 'Tủ Búp Bê Sứ' },
  { id: 'ghost-radio', emoji: '📻', label: 'Radio Tần Số Lạ' },
  { id: 'blood-diary', emoji: '📖', label: 'Nhật Ký Rách Trang' },
  { id: 'forbidden-door', emoji: '🚪', label: 'Cánh Cửa Cấm' },
];

export const SpookyMysteryFeatures: React.FC<{ activeId: SpookyFeatureId }> = ({ activeId }) => {
  switch (activeId) {
    case 'midnight-mode':
      return <MidnightModePanel />;
    case 'cursed-mirror':
      return <CursedMirror />;
    case 'haunted-cases':
      return <HauntedCaseFiles />;
    case 'porcelain-dolls':
      return <PorcelainDollShelf />;
    case 'ghost-radio':
      return <GhostFrequencyRadio />;
    case 'blood-diary':
      return <TornBloodInkDiary />;
    case 'forbidden-door':
      return <TheForbiddenDoor />;
    default:
      return <MidnightModePanel />;
  }
};
