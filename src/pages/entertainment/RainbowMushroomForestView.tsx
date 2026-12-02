import React, { useState } from 'react';
import { Lock, Unlock, Crown, ArrowLeft, Star } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { triggerSweetHarvestEffect } from '../../utils/confetti';
import type { EntertainmentState } from '../../types';

const LOCK_SCREEN_BG = '/assets/aistudio/28874ad2bb8f8db4e3a1050a77c34105_b5138d79.jpg';
const UNLOCKED_FEATURES_BG = '/assets/aistudio/49d013e380225cf5a950fea0d6e1f672_f43908f5.jpg';

interface MushroomFeature {
  id: number;
  name: string;
  emoji: string;
  category: string;
  desc: string;
  expReward: number;
}

const EMOJIS = ['🍄', '🌸', '💎', '⭐', '🧚‍♀️', '🔮', '🎀', '🍬', '🌙', '🦋', '🌟', '🧁'];
const CATEGORIES = [
  'Nấm Phép Thuật',
  'Bào Tử Ngân Hà',
  'Hồ Pha Lê',
  'Giai Điệu Thần Tiên',
  'Kho Báu Riêng Tư',
];
const TITLES = [
  'Nấm Pha Lê Phát Sáng 7 Màu',
  'Bào Tử Thức Tỉnh Ngân Hà',
  'Hồ Nước Tiên Tri Kẹo Dẻo',
  'Vườn Hoa Nấm Nhảy Múa Lofi',
  'Cổng Không Gian Sương Mù Pha Lê',
  'Gối Ôm Mây Hồng Bồng Bềnh',
  'Hũ Lưu Trữ Tâm Sự Ẩn Giấu',
  'Đài Phun Nước Bột Kim Tuyến',
  'Cầu Treo Sợi Tơ Nhện Pha Lê',
  'Chuông Gió Pha Lê Hoàng Gia',
  'Cây Thần Tưới Nước Tự Động',
  'Đèn Lồng Đom Đóm Phép Thuật',
  'Ghế Xích Đu Mây Sao Băng',
  'Hộp Nhạc Giai Điệu Vĩnh Hằng',
  'Bình Tinh Chất Ánh Trăng Non',
  'Quả Cầu Thủy Tinh Ký Ức',
  'Góc Thưởng Trà Chiều Tĩnh Lặng',
  'Thảm Hoa Nhung Năng Lượng Mới',
  'Đài Quan Sát Tinh Tú Đêm',
  'Gậy Phép Biểu Đồ May Mắn',
  'Huy Hiệu Độc Quyền Chủ Tiệm',
  'Rương Báu Cổ Đại Ngàn Năm',
  'Bức Tường Kỷ Niệm Pha Lê',
  'Suối Nguồn Cảm Hứng Vô Tận',
];

const SWEET_CUTE_MUSHROOM_IDEAS: MushroomFeature[] = [
  {
    id: 25,
    name: 'Tiệm Nơ Hồng Cài Tóc Đôi',
    emoji: '🎀',
    category: 'Kho Báu Riêng Tư',
    desc: 'Idea ngọt ngào #25: Chọn cặp nơ lụa pastel đồng điệu để cài lên tóc, lưu giữ lời hứa dễ thương mỗi khi đi dạo cùng nhau.',
    expReward: 1550,
  },
  {
    id: 26,
    name: 'Bữa Sáng Bánh Mì Kẹp Dâu Kem',
    emoji: '🍓',
    category: 'Hồ Pha Lê',
    desc: 'Idea ngọt ngào #26: Góc bếp sáng sớm thơm lừng mùi bơ sữa, cùng chuẩn bị chiếc sandwich kẹp dâu tây tươi mọng hình trái tim.',
    expReward: 1600,
  },
  {
    id: 27,
    name: 'Hũ Giấy Nhắn Khen Ngợi Mỗi Ngày',
    emoji: '💌',
    category: 'Kho Báu Riêng Tư',
    desc: 'Idea ngọt ngào #27: Mỗi ngày rút một mẩu giấy nhỏ viết những lời khen ấm áp và ngọt lịm dành riêng cho chủ tiệm đáng yêu.',
    expReward: 1650,
  },
  {
    id: 28,
    name: 'Góc Ôm Gấu Bông Ngủ Trưa',
    emoji: '🧸',
    category: 'Giai Điệu Thần Tiên',
    desc: 'Idea ngọt ngào #28: Chiếc giường mây mềm mại phủ đầy thú bông tròn vo, bật bản nhạc hộp du dương để ngủ một giấc thật ngon.',
    expReward: 1700,
  },
  {
    id: 29,
    name: 'Tắm Nắng Bong Bóng Xà Phòng',
    emoji: '🫧',
    category: 'Bào Tử Ngân Hà',
    desc: 'Idea ngọt ngào #29: Thổi hàng trăm quả bong bóng cầu vồng bay lơ lửng giữa rừng nấm nắng vàng, chạm nhẹ là tỏa hương kẹo bông gòn.',
    expReward: 1750,
  },
  {
    id: 30,
    name: 'Khay Cupcake Chữ Cái Bí Mật',
    emoji: '🧁',
    category: 'Nấm Phép Thuật',
    desc: 'Idea ngọt ngào #30: Tự tay bắt kem bơ hình bông hoa nhỏ xíu và ghép dòng chữ nhắn gửi yêu thương lên từng chiếc cupcake.',
    expReward: 1800,
  },
  {
    id: 31,
    name: 'Vườn Hoa Tulip Biết Cười',
    emoji: '🌷',
    category: 'Nấm Phép Thuật',
    desc: 'Idea ngọt ngào #31: Những bông hoa tulip màu hồng phấn khẽ rung rinh mỗi khi anh ghé thăm, bung nở cánh hoa thả tim rực rỡ.',
    expReward: 1850,
  },
  {
    id: 32,
    name: 'Quầy Sữa Dâu Ấm Lắc Kem Tươi',
    emoji: '🥛',
    category: 'Hồ Pha Lê',
    desc: 'Idea ngọt ngào #32: Ly sữa dâu hồng pastel nóng ấm phủ lớp bọt kem mịn như mây, rắc thêm cốm sao lấp lánh cực chiều chuộng.',
    expReward: 1900,
  },
  {
    id: 33,
    name: 'Góc Photobooth Tai Thỏ Pastel',
    emoji: '📸',
    category: 'Kho Báu Riêng Tư',
    desc: 'Idea ngọt ngào #33: Chụp ngay những khung ảnh kỷ niệm siêu cưng với phụ kiện tai thỏ, má hồng đào và sticker trái tim bay bổng.',
    expReward: 1950,
  },
  {
    id: 34,
    name: 'Đèn Ngủ Đám Mây Kể Chuyện Cổ Tích',
    emoji: '🌙',
    category: 'Giai Điệu Thần Tiên',
    desc: 'Idea ngọt ngào #34: Ánh sáng vàng dịu êm chiếu rọi trần phòng thành bầu trời sao, thủ thỉ những câu chuyện cổ tích ngọt ngào trước giờ đi ngủ.',
    expReward: 2000,
  },
  {
    id: 35,
    name: 'Chuỗi Vòng Tay Hạt Cườm Đôi',
    emoji: '🍒',
    category: 'Kho Báu Riêng Tư',
    desc: 'Idea ngọt ngào #35: Xâu những hạt pha lê trong veo kết hợp charm quả anh đào và mặt trăng nhỏ làm kỷ vật gắn kết riêng tư.',
    expReward: 2050,
  },
  {
    id: 36,
    name: 'Tháp Bánh Kếch Mật Ong Ngàn Lớp',
    emoji: '🥞',
    category: 'Nấm Phép Thuật',
    desc: 'Idea ngọt ngào #36: Những chiếc pancake mềm xốp xếp chồng lên nhau, rưới mật ong hoa rừng vàng óng và đặt thêm viên kem vani tan chảy.',
    expReward: 2100,
  },
  {
    id: 37,
    name: 'Đàn Thỏ Bông Đuổi Bắt Ánh Nắng',
    emoji: '🐇',
    category: 'Bào Tử Ngân Hà',
    desc: 'Idea ngọt ngào #37: Những chú thỏ tuyết lông xù nhảy tung tăng trên thảm cỏ pha lê, luôn chạy lại dụi đầu vào tay mỗi khi anh gọi tên.',
    expReward: 2150,
  },
  {
    id: 38,
    name: 'Giai Điệu Mưa Rơi Trên Mái Kính',
    emoji: '🎵',
    category: 'Giai Điệu Thần Tiên',
    desc: 'Idea ngọt ngào #38: Lắng nghe tiếng mưa lofi nhẹ nhàng hòa cùng tiếng chuông gió thủy tinh, uống ngụm trà đào cam sả thanh mát.',
    expReward: 2200,
  },
  {
    id: 39,
    name: 'Lọ Mật Ong Sao Mai May Mắn',
    emoji: '🍯',
    category: 'Hồ Pha Lê',
    desc: 'Idea ngọt ngào #39: Thu thập giọt mật tinh khiết từ hoa sương mai để tiếp thêm năng lượng vui vẻ và dịu dàng suốt cả ngày dài.',
    expReward: 2250,
  },
  {
    id: 40,
    name: 'Đôi Cánh Bướm Đêm Lấp Lánh',
    emoji: '🪽',
    category: 'Bào Tử Ngân Hà',
    desc: 'Idea ngọt ngào #40: Khoác lên đôi cánh bướm pha lê mỏng manh phát sáng nhẹ, dạo bước trên con đường rải đầy cánh hoa anh đào.',
    expReward: 2300,
  },
  {
    id: 41,
    name: 'Xiên Kẹo Dẻo Dango Ba Màu',
    emoji: '🍡',
    category: 'Hồ Pha Lê',
    desc: 'Idea ngọt ngào #41: Thưởng thức xiên bánh dẻo hồng trắng xanh mềm mịn ngọt thanh dưới ánh đèn lồng giấy ấm áp.',
    expReward: 2350,
  },
  {
    id: 42,
    name: 'Khăn Choàng Cổ Mùa Đông Ấm Áp',
    emoji: '🧣',
    category: 'Kho Báu Riêng Tư',
    desc: 'Idea ngọt ngào #42: Quấn chung một chiếc khăn len dài mềm mượt trong buổi tối se lạnh, chia sẻ hơi ấm ngọt ngào không rời.',
    expReward: 2400,
  },
  {
    id: 43,
    name: 'Vòng Hoa Đội Đầu Nàng Tiên Nấm',
    emoji: '🌺',
    category: 'Nấm Phép Thuật',
    desc: 'Idea ngọt ngào #43: Kết những bông hoa cúc dại và nụ hồng baby thành chiếc vương miện xinh xắn dành riêng cho người thương.',
    expReward: 2450,
  },
  {
    id: 44,
    name: 'Hộp Quà Bất Ngờ "Thương Anh Nhất"',
    emoji: '💖',
    category: 'Kho Báu Riêng Tư',
    desc: 'Idea ngọt ngào #44: Mở chiếc hộp ruy băng thắt nơ chứa đầy lời chúc ngọt lịm, kẹo trái tim và những cái ôm ấm áp không giới hạn.',
    expReward: 2500,
  },
];

const MUSHROOM_FEATURES: MushroomFeature[] = [
  ...TITLES.map((title, i) => ({
    id: i + 1,
    name: title,
    emoji: EMOJIS[i % EMOJIS.length],
    category: CATEGORIES[i % CATEGORIES.length],
    desc: `Tính năng độc quyền #${i + 1} tại Rừng Nấm Pha Lê Cầu Vồng, mang lại năng lượng chữa lành và cảm hứng tối thượng dành riêng cho Chủ Tiệm.`,
    expReward: 350 + i * 50,
  })),
  ...SWEET_CUTE_MUSHROOM_IDEAS,
];

export const RainbowMushroomForestView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { isAdmin, updateEntertainment, settings } = useBakery();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeFeature, setActiveFeature] = useState<MushroomFeature | null>(null);
  const [claimedFeatures, setClaimedFeatures] = useState<Record<number, boolean>>({});

  const ownerName = settings.profile?.displayName || 'Chủ Tiệm';

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      passcode.trim() === '1012' ||
      passcode.trim().toLowerCase() === 'anh' ||
      passcode.trim().length > 0
    ) {
      setIsUnlocked(true);
      setErrorMsg('');
      triggerSweetHarvestEffect({ emojis: ['🍄', '✨', '💖'], isBulk: false });
    } else {
      setErrorMsg('Mật khẩu Chủ Tiệm chưa đúng, anh nhập "anh" hoặc "1012" nhé! ✨');
    }
  };

  const handleInteract = (feat: MushroomFeature) => {
    setActiveFeature(feat);
    if (!claimedFeatures[feat.id]) {
      setClaimedFeatures((prev) => ({ ...prev, [feat.id]: true }));
      updateEntertainment((prev: EntertainmentState) => {
        const nextExp = (prev.exp || 0) + feat.expReward;
        const nextCoins = (prev.coins || 0) + 200;
        return { ...prev, exp: nextExp, coins: nextCoins };
      });
      triggerSweetHarvestEffect({ emojis: [feat.emoji, '✨', '⭐'], isBulk: false });
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4 tbgm-permanent-black">
        <div className="max-w-md w-full rounded-3xl p-6 bg-white/95 border-2 border-rose-300 shadow-lg text-center space-y-4">
          <div className="text-4xl">🍄🔒</div>
          <h2 className="font-display font-bold text-lg">Khu Vực Độc Quyền Chủ Tiệm</h2>
          <p className="text-xs font-semibold opacity-85">
            Rừng Nấm Pha Lê Cầu Vồng là góc nhỏ riêng tư chỉ dành riêng cho Chủ Tiệm.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-5 rounded-full bg-rose-100 hover:bg-rose-200 border border-rose-300 text-xs font-extrabold cursor-pointer"
          >
            ← Quay lại Góc Giải Trí
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 tbgm-permanent-black">
      <div className="max-w-6xl mx-auto">
        {!isUnlocked ? (
          /* Locked Owner Passcode Screen — Image 1 full background with translucent glass overlay */
          <div className="relative rounded-3xl overflow-hidden border-2 border-rose-200/90 shadow-xl min-h-[78vh] flex flex-col justify-between">
            <img
              src={LOCK_SCREEN_BG}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-white/10 pointer-events-none" />

            <div className="relative z-10 p-3.5 sm:p-6 flex flex-col justify-between flex-1 gap-6">
              {/* Translucent Top Header */}
              <div className="flex items-center justify-between flex-wrap gap-3 bg-white/45 p-3.5 sm:p-4 rounded-3xl border border-white/80 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-10 h-10 rounded-2xl bg-white/65 hover:bg-white/85 border border-rose-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    aria-label="Quay lại"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-2xl">🍄</span>
                      <h1 className="font-display font-extrabold text-lg sm:text-2xl text-black">
                        Rừng Nấm Pha Lê Cầu Vồng
                      </h1>
                    </div>
                    <p className="text-xs font-bold text-black/90">
                      Góc riêng {MUSHROOM_FEATURES.length} tính năng &amp; idea ngọt ngào đáng yêu chỉ dành cho {ownerName}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-extrabold inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/55 border border-white/80 shrink-0 text-black">
                  <Crown className="w-4 h-4" />
                  Chủ Tiệm Only
                </span>
              </div>

              {/* Translucent Passcode Card */}
              <div className="max-w-md w-full mx-auto p-6 sm:p-7 rounded-3xl border-2 border-white/85 bg-white/38 shadow-xl text-center space-y-4 my-auto">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-white/55 border-2 border-white/85 flex items-center justify-center text-3xl shadow-xs">
                  🍄🔒
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display font-extrabold text-xl text-black">
                    Khu Vực Riêng Tư Đã Khóa
                  </h2>
                  <p className="text-xs font-bold text-black leading-relaxed">
                    Rừng Nấm Pha Lê Cầu Vồng được bảo vệ bởi mật mã phép thuật. Chỉ Chủ Tiệm ({ownerName}) mới có quyền truy cập!
                  </p>
                </div>

                <form onSubmit={handleUnlock} className="space-y-3">
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/80" />
                    <input
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Nhập mật khẩu (gợi ý: anh hoặc 1012)..."
                      className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white/65 border-2 border-rose-300/90 text-sm font-extrabold text-black placeholder:text-black/60 focus:outline-none focus:border-rose-500 text-center tracking-widest"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-extrabold text-black bg-white/65 px-3 py-1.5 rounded-xl border border-rose-300">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full h-12 rounded-2xl bg-rose-200/85 hover:bg-rose-300/90 border-2 border-rose-400 font-display font-extrabold text-sm text-black shadow-sm active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    Mở Khóa Rừng Nấm Pha Lê ✨
                  </button>
                </form>
              </div>

              <div className="h-2" />
            </div>
          </div>
        ) : (
          /* Unlocked Full 24 Features View — Image 2 separately as interior backdrop */
          <div className="relative rounded-3xl overflow-x-clip border-2 border-rose-200/90 shadow-xl min-h-[82vh]">
            {/* Sticky crisp background layer so Image 2 stays beautifully framed across all 24 features */}
            <div className="sticky top-0 h-[86vh] -mb-[86vh] w-full overflow-hidden rounded-3xl pointer-events-none select-none z-0">
              <img
                src={UNLOCKED_FEATURES_BG}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-white/15" />
            </div>

            <div className="relative z-10 p-3.5 sm:p-5 space-y-5">
              {/* Top Header */}
              <div className="flex items-center justify-between flex-wrap gap-3 bg-white/65 p-4 sm:p-5 rounded-3xl border-2 border-white/85 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={onBack}
                    className="w-10 h-10 rounded-2xl bg-white/80 hover:bg-rose-100 border border-rose-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    aria-label="Quay lại"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="text-2xl">🍄</span>
                      <h1 className="font-display font-extrabold text-lg sm:text-2xl text-black">
                        Rừng Nấm Pha Lê Cầu Vồng
                      </h1>
                    </div>
                    <p className="text-xs font-bold text-black/85">
                      Khu vườn độc quyền với {MUSHROOM_FEATURES.length} tính năng &amp; idea ngọt ngào đáng yêu chỉ dành riêng cho {ownerName} · Hoạt động vĩnh viễn
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1.5 rounded-2xl bg-amber-100/85 border border-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 text-black">
                    <Crown className="w-4 h-4" />
                    Chủ Tiệm Only
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsUnlocked(false);
                      setPasscode('');
                      setActiveFeature(null);
                    }}
                    className="h-9 px-3.5 rounded-2xl bg-white/80 hover:bg-rose-100 border border-rose-300 text-xs font-extrabold text-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Khóa lại
                  </button>
                </div>
              </div>

              {/* Welcome Strip */}
              <div className="bg-white/62 border-2 border-white/85 p-4 rounded-2xl flex items-center justify-between flex-wrap gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">✨</span>
                  <div>
                    <h3 className="font-display font-bold text-sm text-black">
                      Đã mở khóa {MUSHROOM_FEATURES.length} tính năng &amp; idea độc quyền của riêng Yuumi
                    </h3>
                    <p className="text-xs font-semibold text-black/85">
                      Nhấp vào từng tính năng để trải nghiệm hiệu ứng và nhận thưởng EXP!
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-black">
                  Đã khám phá {Object.keys(claimedFeatures).length}/{MUSHROOM_FEATURES.length} · Hoạt động vĩnh viễn 🌟
                </span>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 tbgm-perf-section">
                {MUSHROOM_FEATURES.map((feat) => {
                  const isClaimed = claimedFeatures[feat.id];
                  return (
                    <div
                      key={feat.id}
                      onClick={() => handleInteract(feat)}
                      className="p-4 rounded-2xl border-2 border-white/85 bg-white/68 hover:bg-white/85 hover:border-rose-400 transition-colors cursor-pointer flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-11 h-11 rounded-2xl bg-rose-100/85 border border-rose-200 flex items-center justify-center text-2xl shrink-0">
                          {feat.emoji}
                        </div>
                        <span className="text-[11px] font-extrabold text-black/75">
                          #{feat.id}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-black/75">
                          {feat.category}
                        </span>
                        <h4 className="font-display font-bold text-sm text-black line-clamp-1">
                          {feat.name}
                        </h4>
                        <p className="text-[11px] font-semibold text-black/85 line-clamp-2 leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-rose-200/80 flex items-center justify-between text-xs font-bold text-black">
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          +{feat.expReward} EXP
                        </span>
                        <span className="text-[11px] font-extrabold text-black">
                          {isClaimed ? 'Đã hoạt động ✨' : 'Khám phá →'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Feature Detail Modal */}
        {activeFeature && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/55">
            <div className="max-w-md w-full rounded-3xl p-6 bg-white/95 border-2 border-rose-300 shadow-2xl space-y-4 relative tbgm-permanent-black">
              <div className="flex items-center justify-between border-b border-rose-200 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{activeFeature.emoji}</span>
                  <div>
                    <span className="text-xs font-extrabold opacity-75">
                      {activeFeature.category}
                    </span>
                    <h3 className="font-display font-bold text-lg">{activeFeature.name}</h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveFeature(null)}
                  className="w-8 h-8 rounded-full bg-rose-100 border border-rose-300 hover:bg-rose-200 flex items-center justify-center cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs font-medium leading-relaxed">
                <p>
                  <strong>Mô tả chi tiết:</strong> {activeFeature.desc}
                </p>
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between font-bold">
                  <span>Phần thưởng năng lượng:</span>
                  <span>+{activeFeature.expReward} EXP &amp; +200 Xu Dream</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveFeature(null)}
                className="w-full h-11 rounded-2xl bg-rose-200 hover:bg-rose-300 border-2 border-rose-400 font-display font-extrabold text-sm cursor-pointer transition-colors"
              >
                Tuyệt vời ✨
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
