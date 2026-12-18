import React, { useEffect, useMemo, useState } from 'react';
import {
  Gift,
  Heart,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import { SweetFairyDust } from '../../components/SweetFairyDust';
import {
  SWEET_GARDEN_EVENT,
  isCakeAddressedToUser,
  pickBuddyReplyLine,
  readSweetGardenLocalState,
} from '../../services/sweetGardenStore';
import { bakeryAudio } from '../../utils/helpers';
import { triggerCandyFireworksConfetti, triggerSparkleMagicBurst } from '../../utils/confetti';
import type { SweetViewProps } from './sweetCornerStore';

export type MagicGiftAuraId = 'sparkle-stars' | 'floating-hearts' | 'fairy-dust' | 'crystal-snow';

export interface MagicGiftCatalogItem {
  id: string;
  name: string;
  emoji: string;
  category: string;
  primaryHex: string;
  secondaryHex: string;
  glowHex: string;
  defaultAura: MagicGiftAuraId;
  description: string;
}

export interface SentMagicGiftRecord {
  id: string;
  giftId: string;
  giftName: string;
  giftEmoji: string;
  primaryHex: string;
  secondaryHex: string;
  glowHex: string;
  auraId: MagicGiftAuraId;
  recipientName: string;
  recipientAvatar: string;
  message: string;
  friendReply: string;
  createdAt: number;
  source?: 'magic-library' | 'friendship-cake';
}

const MAGIC_GIFT_STORAGE_KEY = 'tbgm_magic_gift_library_v1';

export const MAGIC_GIFT_AURAS: Array<{
  id: MagicGiftAuraId;
  name: string;
  emoji: string;
  particles: string[];
  badgeBg: string;
}> = [
  {
    id: 'sparkle-stars',
    name: 'Sao Băng Lấp Lánh',
    emoji: '✨',
    particles: ['✨', '⭐', '🌟', '💫', '✨', '⭐'],
    badgeBg: '#fef3c7',
  },
  {
    id: 'floating-hearts',
    name: 'Trái Tim Ngọt Ngào',
    emoji: '💖',
    particles: ['💖', '💗', '💕', '🌸', '💝', '💗'],
    badgeBg: '#fce7f3',
  },
  {
    id: 'fairy-dust',
    name: 'Bụi Phấn Tiên Hồng',
    emoji: '🧚',
    particles: ['🌸', '🦋', '✨', '🌷', '🎀', '✨'],
    badgeBg: '#f3e8ff',
  },
  {
    id: 'crystal-snow',
    name: 'Tuyết Pha Lê Mộng Mơ',
    emoji: '❄️',
    particles: ['❄️', '💎', '✨', '🫧', '❄️', '💠'],
    badgeBg: '#e0f2fe',
  },
];

export const MAGIC_GIFT_CATALOG: MagicGiftCatalogItem[] = [
  {
    id: 'crystal-music-box',
    name: 'Hộp Nhạc Pha Lê Tuyết',
    emoji: '🎠',
    category: 'Kỷ vật phép thuật',
    primaryHex: '#f472b6',
    secondaryHex: '#e0f2fe',
    glowHex: '#f9a8d4',
    defaultAura: 'crystal-snow',
    description: 'Xoay tròn giai điệu hộp nhạc bạc hà kèm bông tuyết pha lê lấp lánh.',
  },
  {
    id: 'starlight-strawberry-cake',
    name: 'Bánh Kem Dâu Ánh Sao',
    emoji: '🎂',
    category: 'Bánh ngọt phép thuật',
    primaryHex: '#fb7185',
    secondaryHex: '#ffe4e6',
    glowHex: '#fda4af',
    defaultAura: 'floating-hearts',
    description: 'Chiếc bánh kem dâu 3 tầng phủ bụi sao lơ lửng tỏa hương vani ấm áp.',
  },
  {
    id: 'sugar-rose-dome',
    name: 'Hoa Hồng Kẹo Đường Phát Sáng',
    emoji: '🌹',
    category: 'Hoa vĩnh cửu',
    primaryHex: '#e11d48',
    secondaryHex: '#fce7f3',
    glowHex: '#fb7185',
    defaultAura: 'fairy-dust',
    description: 'Đóa hồng kết từ đường pha lê phát sáng dịu dàng trong lồng kính cổ tích.',
  },
  {
    id: 'heart-plush-bear',
    name: 'Gấu Bông Ôm Tim Nhấp Nháy',
    emoji: '🧸',
    category: 'Thú bông kỷ niệm',
    primaryHex: '#f59e0b',
    secondaryHex: '#fef3c7',
    glowHex: '#fcd34d',
    defaultAura: 'floating-hearts',
    description: 'Bé gấu bông mềm mịn ôm trái tim hồng phát nhịp đập ấm áp.',
  },
  {
    id: 'firefly-wish-lantern',
    name: 'Lọ Đom Đóm Sao Băng',
    emoji: '🫙',
    category: 'Ánh sáng ước nguyện',
    primaryHex: '#8b5cf6',
    secondaryHex: '#ede9fe',
    glowHex: '#c4b5fd',
    defaultAura: 'sparkle-stars',
    description: 'Chiếc lọ thủy tinh cất giữ những đốm sáng đom đóm bay lượn suốt đêm.',
  },
  {
    id: 'fairy-tea-set',
    name: 'Ấm Trà Tiên Nữ Tỏa Hương',
    emoji: '🫖',
    category: 'Tiệc trà chiều',
    primaryHex: '#10b981',
    secondaryHex: '#d1fae5',
    glowHex: '#6ee7b7',
    defaultAura: 'fairy-dust',
    description: 'Ấm trà sứ vẽ hoa anh đào tỏa làn khói thơm hình trái tim lấp lánh.',
  },
  {
    id: 'macaron-crown-box',
    name: 'Hộp Macaron Vương Miện',
    emoji: '👑',
    category: 'Bánh ngọt hoàng gia',
    primaryHex: '#ec4899',
    secondaryHex: '#fdf2f8',
    glowHex: '#f472b6',
    defaultAura: 'sparkle-stars',
    description: 'Hộp quà nhung hồng đính vương miện nhỏ cùng 6 chiếc macaron cầu vồng.',
  },
  {
    id: 'moonlight-snow-globe',
    name: 'Quả Cầu Tuyết Ánh Trăng',
    emoji: '🔮',
    category: 'Kỷ vật phép thuật',
    primaryHex: '#38bdf8',
    secondaryHex: '#e0f2fe',
    glowHex: '#7dd3fc',
    defaultAura: 'crystal-snow',
    description: 'Bên trong quả cầu là tiệm bánh thu nhỏ dưới bầu trời trăng lưỡi liềm.',
  },
];

const SWEET_MESSAGE_PRESETS: string[] = [
  'Gửi tặng cậu món quà phép thuật nhỏ xinh này, chúc mỗi ngày của cậu đều ngọt ngào như kem dâu mới đánh! ♡',
  'Cảm ơn cậu vì đã luôn dịu dàng và ấm áp. Mong ánh sao trong hộp quà sẽ mang thật nhiều may mắn đến bên cậu ✨',
  'Dù hôm nay bận rộn thế nào cũng nhớ nghỉ ngơi và mỉm cười thật tươi nha, mình luôn ở đây cổ vũ cậu! 🎀',
  'Một chút phép thuật lấp lánh từ Tiệm Bánh Giấc Mơ gửi tới người bạn đáng yêu nhất trần đời! 🌸',
];

const INITIAL_SEED_GIFTS: SentMagicGiftRecord[] = [
  {
    id: 'seed-gift-1',
    giftId: 'crystal-music-box',
    giftName: 'Hộp Nhạc Pha Lê Tuyết',
    giftEmoji: '🎠',
    primaryHex: '#f472b6',
    secondaryHex: '#e0f2fe',
    glowHex: '#f9a8d4',
    auraId: 'crystal-snow',
    recipientName: 'My Melody',
    recipientAvatar: '🐰',
    message:
      'Tặng Melody chiếc hộp nhạc tuyết pha lê để mỗi tối trước khi ngủ đều nghe thấy khúc hát ru ngọt ngào nhé! ♡',
    friendReply:
      'Áaa tiếng nhạc trong trẻo quá đi mất! Melody sẽ đặt ngay đầu giường ngủ, cảm ơn cậu nhiều lắm nha ♡',
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
    source: 'magic-library',
  },
  {
    id: 'seed-gift-2',
    giftId: 'starlight-strawberry-cake',
    giftName: 'Bánh Kem Dâu Ánh Sao',
    giftEmoji: '🎂',
    primaryHex: '#fb7185',
    secondaryHex: '#ffe4e6',
    glowHex: '#fda4af',
    auraId: 'floating-hearts',
    recipientName: 'Cinnamoroll',
    recipientAvatar: '🐶',
    message:
      'Bánh kem dâu phủ bụi sao nóng hổi vừa ra lò dành riêng cho Cinnamoroll nè, chúc cậu bay cao thật vui!',
    friendReply:
      'Thơm mùi dâu tây quá chừng luôn! Mình ăn một miếng là có sức bay vòng quanh bầu trời mây hồng rồi ✨',
    createdAt: Date.now() - 1000 * 60 * 60 * 42,
    source: 'magic-library',
  },
  {
    id: 'seed-gift-3',
    giftId: 'firefly-wish-lantern',
    giftName: 'Lọ Đom Đóm Sao Băng',
    giftEmoji: '🫙',
    primaryHex: '#8b5cf6',
    secondaryHex: '#ede9fe',
    glowHex: '#c4b5fd',
    auraId: 'sparkle-stars',
    recipientName: 'Kuromi',
    recipientAvatar: '🐱',
    message:
      'Gửi Kuromi chiếc lọ đom đóm tím lấp lánh, chúc mọi điều ước bí mật của cậu đều thành hiện thực nha!',
    friendReply:
      'Hừm... đẹp cực kỳ luôn đó! Mình sẽ giữ kỹ chiếc lọ phép thuật này trên bàn trà của mình 💜',
    createdAt: Date.now() - 1000 * 60 * 60 * 75,
    source: 'magic-library',
  },
];

function loadSavedMagicGifts(): SentMagicGiftRecord[] {
  try {
    if (typeof window === 'undefined') return INITIAL_SEED_GIFTS;
    const raw = window.localStorage.getItem(MAGIC_GIFT_STORAGE_KEY);
    if (!raw) return INITIAL_SEED_GIFTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_SEED_GIFTS;
    return parsed;
  } catch {
    return INITIAL_SEED_GIFTS;
  }
}

function formatDateTimeViShort(ts: number): string {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

/**
 * Animated SVG & CSS Gift Illustration Box
 * Displays a floating magical pedestal, pulsing halo rings, orbiting aura particles, and animated gift emblem.
 */
export const MagicGiftAnimatedArtwork: React.FC<{
  emoji: string;
  primaryHex: string;
  secondaryHex: string;
  glowHex: string;
  auraId: MagicGiftAuraId;
  size?: 'md' | 'lg';
}> = React.memo(({ emoji, primaryHex, secondaryHex, glowHex, auraId, size = 'md' }) => {
  const auraMeta =
    MAGIC_GIFT_AURAS.find((a) => a.id === auraId) || MAGIC_GIFT_AURAS[0];
  const isLarge = size === 'lg';

  const particlePositions = [
    { top: '12%', left: '14%', delay: '0s', duration: '3.1s' },
    { top: '16%', left: '78%', delay: '0.55s', duration: '2.8s' },
    { top: '52%', left: '10%', delay: '1.1s', duration: '3.4s' },
    { top: '58%', left: '82%', delay: '0.3s', duration: '3.0s' },
    { top: '76%', left: '22%', delay: '0.85s', duration: '2.9s' },
    { top: '74%', left: '72%', delay: '1.35s', duration: '3.2s' },
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/80 dark:border-white/15 flex items-center justify-center select-none ${
        isLarge ? 'h-56 sm:h-64' : 'h-40'
      }`}
      style={{
        background: `radial-gradient(circle at 50% 42%, #ffffff 0%, ${secondaryHex} 58%, ${glowHex}55 100%)`,
      }}
    >
      {/* Animated SVG Halo Rings & Pedestal Rays */}
      <svg
        viewBox="0 0 200 160"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`gift-glow-${primaryHex.replace('#', '')}`} cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor={glowHex} stopOpacity="0.55" />
            <stop offset="65%" stopColor={primaryHex} stopOpacity="0.16" />
            <stop offset="100%" stopColor={primaryHex} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft breathing aura circle */}
        <circle
          cx="100"
          cy="76"
          r="56"
          fill={`url(#gift-glow-${primaryHex.replace('#', '')})`}
          className="animate-pulse"
        />

        {/* Rotating dashed magic ring */}
        <g style={{ transformOrigin: '100px 76px', animation: 'spin 18s linear infinite' }}>
          <circle
            cx="100"
            cy="76"
            r="46"
            fill="none"
            stroke={primaryHex}
            strokeWidth="1.4"
            strokeDasharray="6 6"
            strokeOpacity="0.45"
          />
          <circle cx="100" cy="30" r="3" fill={primaryHex} fillOpacity="0.7" />
          <circle cx="100" cy="122" r="3" fill={primaryHex} fillOpacity="0.7" />
          <circle cx="54" cy="76" r="2.5" fill={glowHex} fillOpacity="0.85" />
          <circle cx="146" cy="76" r="2.5" fill={glowHex} fillOpacity="0.85" />
        </g>

        {/* Pedestal Cushion Shadow & Ribbon Base */}
        <ellipse
          cx="100"
          cy="132"
          rx="42"
          ry="10"
          fill={primaryHex}
          fillOpacity="0.22"
        />
        <ellipse
          cx="100"
          cy="129"
          rx="32"
          ry="6.5"
          fill="#ffffff"
          fillOpacity="0.85"
          stroke={primaryHex}
          strokeWidth="1.2"
          strokeOpacity="0.5"
        />
      </svg>

      {/* Floating animated aura particles */}
      {particlePositions.map((pos, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={`absolute pointer-events-none animate-bounce ${
            isLarge ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
          }`}
          style={{
            top: pos.top,
            left: pos.left,
            animationDelay: pos.delay,
            animationDuration: pos.duration,
          }}
        >
          {auraMeta.particles[idx % auraMeta.particles.length]}
        </span>
      ))}

      {/* Central Floating Animated Gift Emblem */}
      <div
        className="relative z-10 flex flex-col items-center justify-center animate-bounce"
        style={{ animationDuration: '2.6s' }}
      >
        <div
          className={`rounded-3xl bg-white/90 border-2 shadow-md flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
            isLarge ? 'w-24 h-24 text-5xl' : 'w-16 h-16 text-3xl'
          }`}
          style={{
            borderColor: primaryHex,
            boxShadow: `0 10px 24px -6px ${glowHex}`,
          }}
        >
          <span>{emoji}</span>
        </div>
      </div>

      {/* Aura effect label pill */}
      <span
        className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-white/80 tbgm-permanent-black shadow-2xs"
        style={{ backgroundColor: auraMeta.badgeBg }}
      >
        {auraMeta.emoji} {auraMeta.name}
      </span>
    </div>
  );
});

export const MagicGiftLibraryView: React.FC<SweetViewProps> = ({ onReward }) => {
  const [customGifts, setCustomGifts] = useState<SentMagicGiftRecord[]>(loadSavedMagicGifts);
  const [gardenState, setGardenState] = useState(() => readSweetGardenLocalState());

  // Form states for sending a new magic gift
  const [selectedGiftId, setSelectedGiftId] = useState<string>(MAGIC_GIFT_CATALOG[0].id);
  const [selectedAuraId, setSelectedAuraId] = useState<MagicGiftAuraId>(
    MAGIC_GIFT_CATALOG[0].defaultAura
  );
  const [selectedFriendName, setSelectedFriendName] = useState<string>(
    () => readSweetGardenLocalState().friends[0]?.name || 'My Melody'
  );
  const [selectedFriendAvatar, setSelectedFriendAvatar] = useState<string>(
    () => readSweetGardenLocalState().friends[0]?.avatar || '🐰'
  );
  const [customFriendInput, setCustomFriendInput] = useState('');
  const [useCustomFriend, setUseCustomFriend] = useState(false);
  const [messageDraft, setMessageDraft] = useState('');

  // Gallery filter & spotlight modal states
  const [searchQuery, setSearchQuery] = useState('');
  const [friendFilter, setFriendFilter] = useState<string>('all');
  const [spotlightGift, setSpotlightGift] = useState<SentMagicGiftRecord | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(MAGIC_GIFT_STORAGE_KEY, JSON.stringify(customGifts));
    } catch {
      // Ignore quota errors
    }
  }, [customGifts]);

  useEffect(() => {
    const onGardenSync = () => {
      setGardenState(readSweetGardenLocalState());
    };
    window.addEventListener(SWEET_GARDEN_EVENT, onGardenSync);
    return () => window.removeEventListener(SWEET_GARDEN_EVENT, onGardenSync);
  }, []);

  // Merge Magic Gift records with any Friendship Cakes the user has sent in Sweet Garden
  const allGiftHistory = useMemo(() => {
    const mappedCakes: SentMagicGiftRecord[] = gardenState.cakes
      .filter((c) => !isCakeAddressedToUser(c, ['me', 'owner'], []))
      .map((cake) => ({
        id: `garden-cake-${cake.id}`,
        giftId: cake.cakeId,
        giftName: cake.cakeName,
        giftEmoji: cake.cakeEmoji || '🎂',
        primaryHex: cake.frostingColor || '#fb7185',
        secondaryHex: cake.spongeColor || '#ffe4e6',
        glowHex: cake.ribbonColor || '#f43f5e',
        auraId: 'floating-hearts' as MagicGiftAuraId,
        recipientName: cake.toName || 'Bạn thân tiệm bánh',
        recipientAvatar: '🎀',
        message: cake.message,
        friendReply:
          cake.thankNote ||
          'Cảm ơn món bánh tình bạn ngọt lịm của cậu nhé! Mình đã cất vào tủ kỷ niệm rồi ♡',
        createdAt: cake.createdAt || Date.now(),
        source: 'friendship-cake',
      }));

    return [...customGifts, ...mappedCakes].sort((a, b) => b.createdAt - a.createdAt);
  }, [customGifts, gardenState.cakes]);

  const recipientList = useMemo(() => {
    const names = new Set<string>();
    allGiftHistory.forEach((g) => {
      if (g.recipientName) names.add(g.recipientName);
    });
    return Array.from(names);
  }, [allGiftHistory]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGiftHistory.filter((item) => {
      if (friendFilter !== 'all' && item.recipientName !== friendFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.giftName.toLowerCase().includes(q) ||
        item.recipientName.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [allGiftHistory, friendFilter, searchQuery]);

  const activeCatalogGift = useMemo(
    () => MAGIC_GIFT_CATALOG.find((g) => g.id === selectedGiftId) || MAGIC_GIFT_CATALOG[0],
    [selectedGiftId]
  );

  const handleSelectCatalogGift = (item: MagicGiftCatalogItem) => {
    setSelectedGiftId(item.id);
    setSelectedAuraId(item.defaultAura);
    bakeryAudio.playChime(987.77);
  };

  const handleSendMagicGift = (e: React.FormEvent) => {
    e.preventDefault();
    const targetName = useCustomFriend
      ? customFriendInput.trim() || 'Người Bạn Đáng Yêu'
      : selectedFriendName;
    const targetAvatar = useCustomFriend ? '🎀' : selectedFriendAvatar;
    const cleanMsg =
      messageDraft.trim() ||
      SWEET_MESSAGE_PRESETS[Math.floor(Math.random() * SWEET_MESSAGE_PRESETS.length)];

    const newRecord: SentMagicGiftRecord = {
      id: `mgift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      giftId: activeCatalogGift.id,
      giftName: activeCatalogGift.name,
      giftEmoji: activeCatalogGift.emoji,
      primaryHex: activeCatalogGift.primaryHex,
      secondaryHex: activeCatalogGift.secondaryHex,
      glowHex: activeCatalogGift.glowHex,
      auraId: selectedAuraId,
      recipientName: targetName,
      recipientAvatar: targetAvatar,
      message: cleanMsg,
      friendReply: pickBuddyReplyLine(),
      createdAt: Date.now(),
      source: 'magic-library',
    };

    setCustomGifts((prev) => [newRecord, ...prev]);
    setMessageDraft('');
    if (useCustomFriend) setCustomFriendInput('');
    setSpotlightGift(newRecord);
    bakeryAudio.playSparkleMagicChime();
    triggerSparkleMagicBurst();
    triggerCandyFireworksConfetti({
      variant: 'gift',
      extraEmojis: [activeCatalogGift.emoji, '🎁', '🍬', '🍭'],
    });
    onReward(
      410,
      26,
      `🎁 Đã gửi "${activeCatalogGift.name}" kèm hiệu ứng động cho ${targetAvatar} ${targetName}!`
    );
  };

  const handleDeleteRecord = (id: string) => {
    setCustomGifts((prev) => prev.filter((item) => item.id !== id));
    if (spotlightGift?.id === id) setSpotlightGift(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bakery-card rounded-3xl p-4 flex items-center gap-3.5 border border-[var(--tbgm-border)]">
          <div className="w-12 h-12 rounded-2xl bg-rose-100/90 dark:bg-rose-950/60 flex items-center justify-center text-2xl shrink-0">
            🎁
          </div>
          <div>
            <div className="font-mono-num font-extrabold text-2xl text-[var(--tbgm-text)]">
              {allGiftHistory.length}
            </div>
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Món quà phép thuật đã trao
            </div>
          </div>
        </div>

        <div className="bakery-card rounded-3xl p-4 flex items-center gap-3.5 border border-[var(--tbgm-border)]">
          <div className="w-12 h-12 rounded-2xl bg-amber-100/90 dark:bg-amber-950/60 flex items-center justify-center text-2xl shrink-0">
            💌
          </div>
          <div>
            <div className="font-mono-num font-extrabold text-2xl text-[var(--tbgm-text)]">
              {recipientList.length}
            </div>
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Người bạn đã nhận lời nhắn ngọt
            </div>
          </div>
        </div>

        <div className="bakery-card rounded-3xl p-4 flex items-center gap-3.5 border border-[var(--tbgm-border)]">
          <div className="w-12 h-12 rounded-2xl bg-violet-100/90 dark:bg-violet-950/60 flex items-center justify-center text-2xl shrink-0">
            ✨
          </div>
          <div>
            <div className="font-mono-num font-extrabold text-2xl text-[var(--tbgm-text)]">
              {MAGIC_GIFT_CATALOG.length} mẫu · 4 hiệu ứng
            </div>
            <div className="text-xs font-semibold text-[var(--tbgm-muted)]">
              Hiệu ứng ảnh động lấp lánh
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout: Left Gift Composer + Live Animated Preview | Right Gift History Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: GÓI & TẶNG QUÀ PHÉP THUẬT MỚI */}
        <form
          onSubmit={handleSendMagicGift}
          className="lg:col-span-5 bakery-card rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--tbgm-border)]"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-[var(--tbgm-primary)]" />
                <span>Gói Quà Phép Thuật Động</span>
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                Chọn món quà, hiệu ứng ảnh động và viết lời nhắn ngọt ngào gửi tặng bạn bè.
              </p>
            </div>
          </div>

          {/* Live Animated Gift Preview Box */}
          <div className="space-y-2">
            <MagicGiftAnimatedArtwork
              emoji={activeCatalogGift.emoji}
              primaryHex={activeCatalogGift.primaryHex}
              secondaryHex={activeCatalogGift.secondaryHex}
              glowHex={activeCatalogGift.glowHex}
              auraId={selectedAuraId}
              size="md"
            />
            <div className="text-center px-2">
              <div className="font-display font-bold text-sm text-[var(--tbgm-text)]">
                {activeCatalogGift.emoji} {activeCatalogGift.name}
              </div>
              <div className="text-[11px] text-[var(--tbgm-muted)]">
                {activeCatalogGift.description}
              </div>
            </div>
          </div>

          {/* Step 1: Choose 1 of 8 Animated Magic Gifts */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--tbgm-text)]">
              1. Chọn món quà phép thuật ({MAGIC_GIFT_CATALOG.length} món)
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {MAGIC_GIFT_CATALOG.map((item) => {
                const active = item.id === selectedGiftId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCatalogGift(item)}
                    className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      active
                        ? 'border-[var(--tbgm-primary)] bg-rose-50/95 dark:bg-rose-950/45 shadow-xs'
                        : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-300'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{item.emoji}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-tight truncate">{item.name}</div>
                      <div className="text-[10px] text-[var(--tbgm-muted)] truncate mt-0.5">
                        {item.category}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Choose Animated Aura Effect */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--tbgm-text)]">
              2. Hiệu ứng ảnh động bao quanh
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {MAGIC_GIFT_AURAS.map((aura) => {
                const active = aura.id === selectedAuraId;
                return (
                  <button
                    key={aura.id}
                    type="button"
                    onClick={() => setSelectedAuraId(aura.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                        : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-300'
                    }`}
                  >
                    <span>{aura.emoji}</span>
                    <span className="truncate">{aura.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Select Friend Recipient */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[var(--tbgm-text)]">
                3. Người bạn nhận quà
              </label>
              <button
                type="button"
                onClick={() => setUseCustomFriend((v) => !v)}
                className="text-[11px] font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3 h-3" />
                <span>{useCustomFriend ? 'Chọn từ danh sách bạn' : 'Nhập tên bạn bất kỳ'}</span>
              </button>
            </div>

            {useCustomFriend ? (
              <input
                type="text"
                value={customFriendInput}
                onChange={(e) => setCustomFriendInput(e.target.value)}
                placeholder="Nhập tên người bạn muốn tặng quà..."
                className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs font-semibold focus:outline-none focus:border-[var(--tbgm-primary)]"
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {gardenState.friends.map((fr) => {
                  const active = fr.name === selectedFriendName;
                  return (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => {
                        setSelectedFriendName(fr.name);
                        setSelectedFriendAvatar(fr.avatar);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--tbgm-primary)] text-white border-transparent shadow-xs'
                          : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/20 hover:border-rose-300'
                      }`}
                    >
                      <span>{fr.avatar}</span>
                      <span>{fr.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 4: Sweet Message & Quick Templates */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[var(--tbgm-text)]">
                4. Lời nhắn ngọt ngào đính kèm
              </label>
              <button
                type="button"
                onClick={() => {
                  const pick =
                    SWEET_MESSAGE_PRESETS[
                      Math.floor(Math.random() * SWEET_MESSAGE_PRESETS.length)
                    ];
                  setMessageDraft(pick);
                }}
                className="text-[11px] font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
              >
                ✨ Gợi ý lời chúc
              </button>
            </div>
            <textarea
              value={messageDraft}
              onChange={(e) => setMessageDraft(e.target.value)}
              rows={3}
              maxLength={240}
              placeholder="Viết đôi dòng nhắn nhủ yêu thương gửi kèm món quà phép thuật..."
              className="w-full rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 px-3.5 py-2.5 text-xs leading-relaxed focus:outline-none focus:border-[var(--tbgm-primary)]"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-full bakery-btn-primary text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Send className="w-4 h-4" />
            <span>Trao Quà &amp; Lưu Vào Thư Viện ✨</span>
          </button>
        </form>

        {/* RIGHT: KỆ LƯU TRỮ LỊCH SỬ NHỮNG MÓN QUÀ ĐÃ TẶNG BẠN BÈ */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bakery-card rounded-3xl p-5 space-y-3.5 border border-[var(--tbgm-border)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[var(--tbgm-primary)]" />
                  <span>Lịch Sử Quà Đã Tặng Bạn Bè ({filteredHistory.length})</span>
                </h2>
                <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                  Bấm vào bất kỳ thẻ quà nào để mở màn hình trình chiếu hiệu ứng ảnh động &amp; lời chúc.
                </p>
              </div>

              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm quà, tên bạn, lời nhắn..."
                  className="w-full h-9 pl-8 pr-3 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 text-xs focus:outline-none focus:border-[var(--tbgm-primary)]"
                />
              </div>
            </div>

            {/* Recipient Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setFriendFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-all border ${
                  friendFilter === 'all'
                    ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                    : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
              >
                Tất cả bạn bè ({allGiftHistory.length})
              </button>
              {recipientList.map((rName) => {
                const active = friendFilter === rName;
                return (
                  <button
                    key={rName}
                    type="button"
                    onClick={() => setFriendFilter(rName)}
                    className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-all border ${
                      active
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                        : 'bg-white/80 dark:bg-black/25 border-[var(--tbgm-border)] hover:border-rose-300'
                    }`}
                  >
                    {rName}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="bakery-card rounded-3xl p-10 text-center space-y-2 border border-[var(--tbgm-border)]">
              <div className="text-4xl">🎁</div>
              <h3 className="font-display font-bold text-base">
                Chưa tìm thấy món quà nào khớp bộ lọc
              </h3>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Hãy gói một món quà phép thuật mới ở khung bên trái để lưu vào thư viện kỷ niệm nhé!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredHistory.map((record) => (
                <article
                  key={record.id}
                  onClick={() => {
                    setSpotlightGift(record);
                    bakeryAudio.playChime(1046.5);
                    triggerCandyFireworksConfetti({
                      variant: 'quick',
                      extraEmojis: [record.giftEmoji, '🎁', '🍬', '🍭'],
                    });
                  }}
                  className="bakery-card tbgm-sweet-dust-card rounded-3xl p-4 border border-[var(--tbgm-border)] hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
                >
                  <SweetFairyDust />
                  <div className="relative z-10 space-y-3">
                    {/* Animated Gift Stage */}
                    <MagicGiftAnimatedArtwork
                      emoji={record.giftEmoji}
                      primaryHex={record.primaryHex}
                      secondaryHex={record.secondaryHex}
                      glowHex={record.glowHex}
                      auraId={record.auraId}
                      size="md"
                    />

                    {/* Recipient & Timestamp Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-100/90 border border-rose-200 text-[11px] font-extrabold tbgm-permanent-black">
                          <span>Gửi tới: {record.recipientAvatar}</span>
                          <span className="truncate">{record.recipientName}</span>
                        </div>
                        <h3 className="font-display font-bold text-base text-[var(--tbgm-text)] mt-1.5 truncate">
                          {record.giftEmoji} {record.giftName}
                        </h3>
                      </div>
                      {record.source === 'magic-library' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRecord(record.id);
                          }}
                          title="Xóa khỏi thư viện"
                          className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[var(--tbgm-muted)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Sweet Message Bubble */}
                    <div className="p-3 rounded-2xl bg-rose-50/85 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-800/60 space-y-1">
                      <div className="text-[10px] font-extrabold text-[var(--tbgm-primary)] flex items-center gap-1">
                        <Heart className="w-3 h-3 fill-current" />
                        <span>Lời nhắn ngọt ngào của bạn:</span>
                      </div>
                      <p className="text-xs text-[var(--tbgm-text)] leading-relaxed italic">
                        “{record.message}”
                      </p>
                    </div>

                    {/* Friend's Reply Note */}
                    {record.friendReply && (
                      <div className="p-2.5 rounded-2xl bg-white/80 dark:bg-black/25 border border-[var(--tbgm-border)] text-[11px] text-[var(--tbgm-muted)] leading-snug">
                        <strong className="text-[var(--tbgm-text)]">
                          {record.recipientAvatar} {record.recipientName} hồi âm:
                        </strong>{' '}
                        “{record.friendReply}”
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 pt-2.5 border-t border-[var(--tbgm-border)] flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-num text-[var(--tbgm-muted)]">
                      {formatDateTimeViShort(record.createdAt)}
                    </span>
                    <span className="font-extrabold text-[var(--tbgm-primary)] inline-flex items-center gap-1 group-hover:underline">
                      <Sparkles className="w-3 h-3" />
                      <span>Mở hiệu ứng động</span>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FULL ANIMATED GIFT PROJECTION MODAL */}
      {spotlightGift && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => setSpotlightGift(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bakery-card p-6 border-2 border-rose-300 dark:border-rose-800 shadow-2xl space-y-4 relative overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setSpotlightGift(null)}
              aria-label="Đóng trình chiếu quà tặng"
              className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/40 inline-flex items-center justify-center hover:border-rose-400 cursor-pointer z-20"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--tbgm-primary)]">
              <Sparkles className="w-4 h-4" />
              <span>HỘP KÝ ỨC QUÀ TẶNG PHÉP THUẬT</span>
            </div>

            <MagicGiftAnimatedArtwork
              emoji={spotlightGift.giftEmoji}
              primaryHex={spotlightGift.primaryHex}
              secondaryHex={spotlightGift.secondaryHex}
              glowHex={spotlightGift.glowHex}
              auraId={spotlightGift.auraId}
              size="lg"
            />

            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 border border-rose-200 text-xs font-extrabold tbgm-permanent-black">
                <span>Dành tặng {spotlightGift.recipientAvatar}</span>
                <span>{spotlightGift.recipientName}</span>
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[var(--tbgm-text)] pt-1">
                {spotlightGift.giftEmoji} {spotlightGift.giftName}
              </h3>
              <div className="text-[11px] font-mono-num text-[var(--tbgm-muted)]">
                Đã gửi lúc {formatDateTimeViShort(spotlightGift.createdAt)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-800 space-y-1.5">
              <div className="text-xs font-extrabold text-[var(--tbgm-primary)] flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span>Lời nhắn ngọt ngào đính kèm:</span>
              </div>
              <p className="text-sm text-[var(--tbgm-text)] leading-relaxed italic font-medium">
                “{spotlightGift.message}”
              </p>
            </div>

            {spotlightGift.friendReply && (
              <div className="p-3.5 rounded-2xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] text-xs leading-relaxed">
                <strong className="text-[var(--tbgm-text)]">
                  {spotlightGift.recipientAvatar} {spotlightGift.recipientName} nhắn lại:
                </strong>{' '}
                “{spotlightGift.friendReply}”
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  bakeryAudio.playSparkleMagicChime();
                  triggerSparkleMagicBurst();
                  onReward(390, 385, `✨ Tung bụi phép chúc phúc cho hộp quà ${spotlightGift.giftName}!`);
                }}
                className="h-10 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                <span>Tung bụi phép lấp lánh (+350~400 EXP)</span>
              </button>
              <button
                type="button"
                onClick={() => setSpotlightGift(null)}
                className="h-10 px-5 rounded-full text-xs font-extrabold bakery-btn-primary cursor-pointer"
              >
                Đóng hộp quà
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
