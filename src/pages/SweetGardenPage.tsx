import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarHeart,
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Mail,
  MailOpen,
  Plus,
  Send,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  type BakeryFriend,
  type CustomCakeDesign,
  DECORATOR_FROSTINGS,
  DECORATOR_SPONGES,
  DECORATOR_TOPPINGS,
  FRIENDSHIP_CAKE_PRESETS,
  type FriendshipCakeGift,
  MOOD_FLAVORS,
  type MoodJarEntry,
  RIBBON_COLORS,
  SWEET_GARDEN_EVENT,
  type SweetCountdownItem,
  type SweetGardenLocalState,
  WISH_CHARMS,
  type WishRibbonItem,
  computeDaysUntilCountdown,
  generateDailyLoveLetter,
  getCurrentSeason,
  getMonthKey,
  getTodayDateKey,
  isCakeAddressedToUser,
  mergeFriendshipCakes,
  mergeWishRibbons,
  pickBuddyReplyLine,
  readSweetGardenLocalState,
  writeSweetGardenLocalState,
} from '../services/sweetGardenStore';
import {
  CakeDecoratorSvg,
  MiniFriendshipCakeSvg,
  MoodJarSvg,
  WishingTreeSvg,
} from '../components/SweetGardenVisuals';
import { bakeryAudio } from '../utils/helpers';
import { triggerSparkleMagicBurst } from '../utils/confetti';
const CozyPastelFeatures = React.lazy(() =>
  import('./dreamnight/CozyPastelFeatures').then((m) => ({ default: m.CozyPastelFeatures }))
);
const CreepyCuteFeatures = React.lazy(() =>
  import('./dreamnight/CreepyCuteFeatures').then((m) => ({ default: m.CreepyCuteFeatures }))
);

type SweetGardenTab =
  | 'friendship'
  | 'letters'
  | 'decorator'
  | 'countdown'
  | 'wishes'
  | 'mood'
  | 'sticker-album'
  | 'sweet-postcard'
  | 'cotton-cloud'
  | 'spirit-closet'
  | 'day-night-garden';

const FRIEND_AVATAR_CHOICES = ['🐰', '🐱', '🐶', '🦊', '🐻', '🐼', '🦢', '🌸', '🍓', '🧁', '🦋', '🌙'];
const COUNTDOWN_EMOJI_CHOICES = ['🎂', '💖', '🌸', '🎀', '⭐', '🧁', '🎉', '💍', '🌙', '🍓'];
const MOOD_MILESTONES = [
  { days: 3, coins: 120, exp: 50, label: '3 ngày ngọt' },
  { days: 7, coins: 260, exp: 110, label: '7 ngày êm ái' },
  { days: 15, coins: 520, exp: 220, label: '15 ngày rực rỡ' },
  { days: 25, coins: 900, exp: 400, label: '25 ngày đầy hũ' },
];

function formatRelativeTime(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} ngày trước`;
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function parseBirthdayToIso(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const iso = cleaned.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    const m = Number(iso[2]);
    const d = Number(iso[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${iso[1]}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  const dmy = cleaned.match(/(\d{1,2})\s*[/.-]\s*(\d{1,2})(?:\s*[/.-]\s*(\d{2,4}))?/);
  if (dmy) {
    const d = Number(dmy[1]);
    const m = Number(dmy[2]);
    const y = dmy[3] ? (dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3]) : String(new Date().getFullYear());
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  const vn = cleaned.match(/(\d{1,2})\s*tháng\s*(\d{1,2})/i);
  if (vn) {
    const d = Number(vn[1]);
    const m = Number(vn[2]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${new Date().getFullYear()}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return null;
}

function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const SweetGardenPage: React.FC = () => {
  const {
    characters,
    settings,
    activeUserAccount,
    isAdmin,
    setRoute,
    pushToast,
    rewardActivity,
  } = useBakery();

  const [activeTab, setActiveTab] = useState<SweetGardenTab>('friendship');
  const [garden, setGarden] = useState<SweetGardenLocalState>(() => readSweetGardenLocalState());
  const replyTimersRef = useRef<number[]>([]);

  // User identity for Friendship Cakes & Wishing Tree
  const userDisplayName = useMemo(() => {
    const name =
      activeUserAccount?.displayName?.trim() ||
      settings.profile?.displayName?.trim() ||
      (isAdmin ? 'Chủ Tiệm Bánh' : 'Khách Thân Yêu');
    return name;
  }, [activeUserAccount?.displayName, settings.profile?.displayName, isAdmin]);

  const userIdentity = useMemo(() => {
    const names = [
      settings.profile?.displayName || '',
      activeUserAccount?.displayName || '',
      isAdmin ? 'Chủ Tiệm' : '',
      userDisplayName,
    ].filter(Boolean);
    const ids = [activeUserAccount?.id || '', isAdmin ? 'owner' : '', 'me'].filter(Boolean);
    return { ids, names };
  }, [
    settings.profile?.displayName,
    activeUserAccount?.displayName,
    activeUserAccount?.id,
    isAdmin,
    userDisplayName,
  ]);

  const commitGarden = useCallback(
    (updater: (prev: SweetGardenLocalState) => SweetGardenLocalState) => {
      setGarden((prev) => {
        const next = updater(prev);
        writeSweetGardenLocalState(next);
        return next;
      });
    },
    []
  );

  // Sync with isolated server store (/api/sweet-garden/state) & listen to local updates
  useEffect(() => {
    let active = true;
    const syncRemote = async () => {
      try {
        const res = await fetch('/api/sweet-garden/state', { cache: 'no-store' });
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          cakes?: FriendshipCakeGift[];
          wishes?: WishRibbonItem[];
        };
        if (!active) return;
        setGarden((prev) => {
          const mergedCakes = Array.isArray(data.cakes)
            ? mergeFriendshipCakes(prev.cakes, data.cakes)
            : prev.cakes;
          const mergedWishes = Array.isArray(data.wishes)
            ? mergeWishRibbons(prev.wishes, data.wishes)
            : prev.wishes;
          const next = { ...prev, cakes: mergedCakes, wishes: mergedWishes };
          writeSweetGardenLocalState(next);
          return next;
        });
      } catch {
        // Offline fallback
      }
    };
    void syncRemote();

    const onLocalSync = () => {
      setGarden(readSweetGardenLocalState());
    };
    window.addEventListener(SWEET_GARDEN_EVENT, onLocalSync);
    return () => {
      active = false;
      window.removeEventListener(SWEET_GARDEN_EVENT, onLocalSync);
      replyTimersRef.current.forEach((t) => window.clearTimeout(t));
      replyTimersRef.current = [];
    };
  }, []);

  // =========================================================================
  // TAB 1: BÁNH TÌNH BẠN (FRIENDSHIP CAKES)
  // =========================================================================
  const [selectedFriendId, setSelectedFriendId] = useState<string>(
    () => readSweetGardenLocalState().friends[0]?.id || 'buddy-melody'
  );
  const [selectedCakeSource, setSelectedCakeSource] = useState<string>(FRIENDSHIP_CAKE_PRESETS[0].id);
  const [giftRibbonId, setGiftRibbonId] = useState<WishRibbonItem['ribbonColor']>('rose');
  const [giftMessage, setGiftMessage] = useState('');
  const [sendingCake, setSendingCake] = useState(false);

  const [showAddFriend, setShowAddFriend] = useState(false);
  const [newFriendName, setNewFriendName] = useState('');
  const [newFriendNick, setNewFriendNick] = useState('');
  const [newFriendAvatar, setNewFriendAvatar] = useState('🐰');

  const [inboxThankDrafts, setInboxThankDrafts] = useState<Record<string, string>>({});

  const selectedFriend = useMemo(
    () => garden.friends.find((f) => f.id === selectedFriendId) || garden.friends[0] || null,
    [garden.friends, selectedFriendId]
  );

  const receivedCakes = useMemo(
    () =>
      garden.cakes
        .filter((c) => isCakeAddressedToUser(c, userIdentity.ids, userIdentity.names))
        .sort((a, b) => {
          const aUnread = a.openedAt ? 1 : 0;
          const bUnread = b.openedAt ? 1 : 0;
          if (aUnread !== bUnread) return aUnread - bUnread;
          return (b.createdAt || 0) - (a.createdAt || 0);
        }),
    [garden.cakes, userIdentity]
  );

  const unreadReceivedCount = useMemo(
    () => receivedCakes.filter((c) => !c.openedAt).length,
    [receivedCakes]
  );

  const sentCakes = useMemo(
    () =>
      garden.cakes
        .filter((c) => !isCakeAddressedToUser(c, userIdentity.ids, userIdentity.names))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [garden.cakes, userIdentity]
  );

  const selectableGiftCakes = useMemo(() => {
    const customOptions = garden.customCakes.map((cc) => {
      const sp = DECORATOR_SPONGES.find((s) => s.id === cc.spongeId) || DECORATOR_SPONGES[0];
      const fr = DECORATOR_FROSTINGS.find((f) => f.id === cc.frostingId) || DECORATOR_FROSTINGS[0];
      const rb = RIBBON_COLORS.find((r) => r.id === cc.ribbonId) || RIBBON_COLORS[0];
      return {
        id: `custom:${cc.id}`,
        name: `${cc.name} (Tự làm)`,
        emoji: '🎂',
        spongeColor: sp.fill,
        frostingColor: fr.color,
        ribbonColor: rb.hex,
        tagline: cc.dedication ? `Ghi chú trên bánh: "${cc.dedication}"` : 'Bánh sinh nhật tự tay trang trí',
      };
    });
    return [...customOptions, ...FRIENDSHIP_CAKE_PRESETS];
  }, [garden.customCakes]);

  const activeCakeOption = useMemo(
    () =>
      selectableGiftCakes.find((c) => c.id === selectedCakeSource) || selectableGiftCakes[0],
    [selectableGiftCakes, selectedCakeSource]
  );

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFriendName.trim();
    if (!name) {
      pushToast('Hãy nhập tên người bạn muốn thêm vào danh sách nhé!', 'info');
      return;
    }
    const created: BakeryFriend = {
      id: `friend-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      nickname: newFriendNick.trim() || 'Bạn ngọt tiệm bánh',
      avatar: newFriendAvatar,
      favoriteFlavor: FRIENDSHIP_CAKE_PRESETS[Math.floor(Math.random() * FRIENDSHIP_CAKE_PRESETS.length)].name,
      affection: 1,
      isPresetBuddy: false,
      addedAt: Date.now(),
    };
    commitGarden((prev) => ({
      ...prev,
      friends: [created, ...prev.friends],
    }));
    setSelectedFriendId(created.id);
    setNewFriendName('');
    setNewFriendNick('');
    setShowAddFriend(false);
    bakeryAudio.playChime(987.77);
    pushToast(`🎀 Đã thêm ${created.avatar} ${created.name} vào danh sách bạn bè!`, 'sparkle');
  };

  const handleRemoveFriend = (friendId: string) => {
    commitGarden((prev) => {
      const nextFriends = prev.friends.filter((f) => f.id !== friendId);
      return { ...prev, friends: nextFriends };
    });
    if (selectedFriendId === friendId) {
      const fallback = garden.friends.find((f) => f.id !== friendId);
      if (fallback) setSelectedFriendId(fallback.id);
    }
    pushToast('Đã gỡ khỏi danh sách bạn bè.', 'info');
  };

  const deliverIncomingCakeFromBuddy = useCallback(
    async (buddy: BakeryFriend, customText?: string) => {
      const preset =
        FRIENDSHIP_CAKE_PRESETS[Math.floor(Math.random() * FRIENDSHIP_CAKE_PRESETS.length)];
      const incoming: FriendshipCakeGift = {
        id: `cake-in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromId: buddy.id,
        fromName: buddy.name,
        fromAvatar: buddy.avatar,
        toId: 'me',
        toName: userDisplayName,
        cakeId: preset.id,
        cakeName: preset.name,
        cakeEmoji: preset.emoji,
        spongeColor: preset.spongeColor,
        frostingColor: preset.frostingColor,
        ribbonColor: preset.ribbonColor,
        message: customText || pickBuddyReplyLine(),
        createdAt: Date.now(),
      };

      commitGarden((prev) => ({
        ...prev,
        cakes: mergeFriendshipCakes([incoming], prev.cakes),
      }));

      try {
        await fetch('/api/sweet-garden/cakes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(incoming),
        });
      } catch {
        // Already persisted locally
      }
    },
    [commitGarden, userDisplayName]
  );

  const handleSendFriendshipCake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFriend || !activeCakeOption || sendingCake) return;
    setSendingCake(true);

    const ribbonMeta = RIBBON_COLORS.find((r) => r.id === giftRibbonId) || RIBBON_COLORS[0];
    const msg =
      giftMessage.trim() ||
      `Gửi ${selectedFriend.name} một chiếc ${activeCakeOption.name} siêu ngọt ngào, chúc cậu hôm nay thật vui nhé ♡`;

    const newCake: FriendshipCakeGift = {
      id: `cake-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromId: activeUserAccount?.id || (isAdmin ? 'owner' : 'me'),
      fromName: userDisplayName,
      fromAvatar: '🧁',
      toId: selectedFriend.id,
      toName: selectedFriend.name,
      cakeId: activeCakeOption.id,
      cakeName: activeCakeOption.name,
      cakeEmoji: activeCakeOption.emoji,
      spongeColor: activeCakeOption.spongeColor,
      frostingColor: activeCakeOption.frostingColor,
      ribbonColor: ribbonMeta.hex,
      message: msg,
      createdAt: Date.now(),
    };

    commitGarden((prev) => ({
      ...prev,
      cakes: mergeFriendshipCakes([newCake], prev.cakes),
      friends: prev.friends.map((f) =>
        f.id === selectedFriend.id ? { ...f, affection: (f.affection || 0) + 1 } : f
      ),
    }));

    try {
      await fetch('/api/sweet-garden/cakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCake),
      });
    } catch {
      // Saved locally
    }

    rewardActivity({
      locationId: 'friendship-cake-send',
      coins: 110,
      exp: 55,
      toastText: `🎀 Đã gửi ${activeCakeOption.name} tới ${selectedFriend.name}!`,
    });
    bakeryAudio.playChime(1046.5);
    triggerSparkleMagicBurst({ intensity: 'normal' });
    setGiftMessage('');
    setSendingCake(false);

    // If sending to a preset bakery buddy, they happily bake & send a sweet return cake in 2.2s!
    if (selectedFriend.isPresetBuddy) {
      const targetBuddy = selectedFriend;
      const timerId = window.setTimeout(() => {
        void deliverIncomingCakeFromBuddy(targetBuddy);
      }, 2200);
      replyTimersRef.current.push(timerId);
    }
  };

  const handleOpenInboxCake = async (cake: FriendshipCakeGift) => {
    const now = Date.now();
    const note =
      (inboxThankDrafts[cake.id] || '').trim() ||
      'Cảm ơn chiếc bánh tình bạn siêu ngọt ngào nhé! 💕';

    commitGarden((prev) => ({
      ...prev,
      cakes: prev.cakes.map((c) =>
        c.id === cake.id ? { ...c, openedAt: now, thankedAt: now, thankNote: note } : c
      ),
      friends: prev.friends.map((f) =>
        f.id === cake.fromId || f.name === cake.fromName
          ? { ...f, affection: (f.affection || 0) + 1 }
          : f
      ),
      seenReceivedCakeIds: Array.from(new Set([...(prev.seenReceivedCakeIds || []), cake.id])),
    }));

    try {
      await fetch(`/api/sweet-garden/cakes/${encodeURIComponent(cake.id)}/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thankNote: note }),
      });
    } catch {
      // Saved locally
    }

    rewardActivity({
      locationId: 'friendship-cake-open',
      coins: 95,
      exp: 45,
      toastText: `🍰 Đã mở bánh từ ${cake.fromName} và gửi lời cảm ơn ngọt ngào!`,
    });
    bakeryAudio.playChime(1318.5);
    triggerSparkleMagicBurst({ intensity: 'normal' });
  };

  const handleSurpriseBuddyCake = () => {
    const buddies = garden.friends.filter((f) => f.isPresetBuddy);
    const pool = buddies.length > 0 ? buddies : garden.friends;
    if (pool.length === 0) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    void deliverIncomingCakeFromBuddy(chosen);
  };

  // =========================================================================
  // TAB 2: HỘP THƯ TÌNH & LỜI NHẮN THEO MÙA (LOVE CAPSULE)
  // =========================================================================
  const todayKey = getTodayDateKey();
  const seasonMeta = useMemo(() => getCurrentSeason(), []);
  const hasOpenedTodayLetter = garden.lastLetterDate === todayKey;
  const [selectedLetterId, setSelectedLetterId] = useState<string | null>(
    () => readSweetGardenLocalState().loveLetters[0]?.id || null
  );

  const activeLetter = useMemo(
    () =>
      garden.loveLetters.find((l) => l.id === selectedLetterId) || garden.loveLetters[0] || null,
    [garden.loveLetters, selectedLetterId]
  );

  const handleUnsealDailyLetter = () => {
    if (hasOpenedTodayLetter) {
      pushToast('Hôm nay bạn đã bóc thư mật rồi, ngày mai lại ghé mở thư mới nhé 💌', 'info');
      return;
    }
    const letter = generateDailyLoveLetter(characters, todayKey);
    commitGarden((prev) => ({
      ...prev,
      lastLetterDate: todayKey,
      loveLetters: [letter, ...prev.loveLetters],
    }));
    setSelectedLetterId(letter.id);
    rewardActivity({
      locationId: 'seasonal-love-letter',
      coins: 130,
      exp: 60,
      toastText: `💌 Đã bóc thư từ ${letter.senderName} và nhận ${letter.pastryGift}!`,
    });
    bakeryAudio.playChime(1174.66);
    triggerSparkleMagicBurst({ intensity: 'normal' });
  };

  // =========================================================================
  // TAB 3: TỦ TỰ THIẾT KẾ BÁNH SINH NHẬT (CAKE DECORATOR)
  // =========================================================================
  const [cakeName, setCakeName] = useState('Bánh Kem Giấc Mơ Hồng');
  const [cakeDedication, setCakeDedication] = useState('Sweet Day ♡');
  const [spongeId, setSpongeId] = useState(DECORATOR_SPONGES[1].id);
  const [frostingId, setFrostingId] = useState(DECORATOR_FROSTINGS[0].id);
  const [toppingIds, setToppingIds] = useState<string[]>(['strawberries', 'ribbon-bow', 'sugar-pearls']);
  const [candleNumber, setCandleNumber] = useState('18');
  const [cakeRibbonId, setCakeRibbonId] = useState<WishRibbonItem['ribbonColor']>('rose');
  const [giftCharId, setGiftCharId] = useState<string>('');

  const realCharacters = useMemo(
    () => characters.filter((c) => !c.isDemo && c.name?.trim()),
    [characters]
  );

  useEffect(() => {
    if (!giftCharId && realCharacters.length > 0) {
      setGiftCharId(realCharacters[0].id);
    }
  }, [giftCharId, realCharacters]);

  const toggleTopping = (id: string) => {
    setToppingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const buildCurrentCakeDesign = (giftedToName?: string): CustomCakeDesign => ({
    id: `custom-cake-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cakeName.trim() || 'Bánh Sinh Nhật Tự Thiết Kế',
    dedication: cakeDedication.trim(),
    spongeId,
    frostingId,
    toppingIds: [...toppingIds],
    candleNumber: candleNumber.trim().slice(0, 3),
    ribbonId: cakeRibbonId,
    createdAt: Date.now(),
    giftedToName,
  });

  const handleSaveCustomCake = () => {
    const design = buildCurrentCakeDesign();
    commitGarden((prev) => ({
      ...prev,
      customCakes: [design, ...prev.customCakes],
    }));
    rewardActivity({
      locationId: 'cake-decorator-save',
      coins: 120,
      exp: 60,
      toastText: `🧁 Đã trưng bày "${design.name}" lên Quầy Bánh Tự Làm!`,
    });
    bakeryAudio.playChime(1046.5);
  };

  const handleGiftCakeToCharacter = () => {
    const targetChar = realCharacters.find((c) => c.id === giftCharId);
    if (!targetChar) {
      pushToast('Hiện chưa có nhân vật trong tủ để tặng bánh. Hãy lưu bánh lên quầy trước nhé!', 'info');
      return;
    }
    const design = buildCurrentCakeDesign(targetChar.name);
    commitGarden((prev) => ({
      ...prev,
      customCakes: [design, ...prev.customCakes],
      charAffection: {
        ...prev.charAffection,
        [targetChar.id]: (prev.charAffection[targetChar.id] || 0) + 1,
      },
    }));
    rewardActivity({
      locationId: 'cake-decorator-gift-char',
      coins: 150,
      exp: 75,
      toastText: `💖 Đã tặng "${design.name}" cho ${targetChar.name}! Độ thân mật +1 ♥`,
    });
    bakeryAudio.playChime(1318.5);
    triggerSparkleMagicBurst({ intensity: 'normal' });
  };

  const handleSendCustomCakeToFriend = () => {
    const design = buildCurrentCakeDesign();
    commitGarden((prev) => ({
      ...prev,
      customCakes: [design, ...prev.customCakes],
    }));
    setSelectedCakeSource(`custom:${design.id}`);
    setActiveTab('friendship');
    pushToast(`🎂 Đã chọn "${design.name}" làm quà Bánh Tình Bạn — chọn người nhận rồi gửi ngay nhé!`, 'sparkle');
  };

  const handleDeleteCustomCake = (id: string) => {
    commitGarden((prev) => ({
      ...prev,
      customCakes: prev.customCakes.filter((c) => c.id !== id),
    }));
    pushToast('Đã dọn chiếc bánh khỏi quầy trưng bày.', 'info');
  };

  // =========================================================================
  // TAB 4: LỊCH KỶ NIỆM & ĐẾM NGÀY ĐẶC BIỆT (SWEET COUNTDOWN)
  // =========================================================================
  const [cdTitle, setCdTitle] = useState('');
  const [cdEmoji, setCdEmoji] = useState('🎂');
  const [cdDate, setCdDate] = useState(todayKey);
  const [cdCategory, setCdCategory] = useState<SweetCountdownItem['category']>('anniversary');
  const [cdRepeat, setCdRepeat] = useState(true);
  const [cdNote, setCdNote] = useState('');

  const sortedCountdowns = useMemo(() => {
    return garden.countdowns
      .map((item) => ({
        item,
        calc: computeDaysUntilCountdown(item.date, item.repeatYearly),
      }))
      .sort((a, b) => {
        if (a.calc.isToday && !b.calc.isToday) return -1;
        if (!a.calc.isToday && b.calc.isToday) return 1;
        if (a.calc.isPast !== b.calc.isPast) return a.calc.isPast ? 1 : -1;
        return a.calc.daysLeft - b.calc.daysLeft;
      });
  }, [garden.countdowns]);

  const handleAddCountdown = (e: React.FormEvent) => {
    e.preventDefault();
    const title = cdTitle.trim();
    if (!title || !cdDate) {
      pushToast('Hãy nhập tên sự kiện và chọn ngày đặc biệt nhé!', 'info');
      return;
    }
    const created: SweetCountdownItem = {
      id: `cd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      emoji: cdEmoji,
      date: cdDate,
      repeatYearly: cdRepeat,
      category: cdCategory,
      note: cdNote.trim(),
      claimedYears: [],
      createdAt: Date.now(),
    };
    commitGarden((prev) => ({
      ...prev,
      countdowns: [created, ...prev.countdowns],
    }));
    setCdTitle('');
    setCdNote('');
    bakeryAudio.playChime(987.77);
    pushToast(`📅 Đã thêm "${created.title}" vào Lịch Kỷ Niệm!`, 'sparkle');
  };

  const handleImportCharBirthdays = () => {
    const existingKeys = new Set(
      garden.countdowns.map((c) => `${c.title.toLowerCase()}::${c.date.slice(5)}`)
    );
    const toAdd: SweetCountdownItem[] = [];
    for (const ch of realCharacters) {
      const iso = parseBirthdayToIso(ch.birthday);
      if (!iso) continue;
      const title = `Sinh nhật ${ch.name}`;
      const key = `${title.toLowerCase()}::${iso.slice(5)}`;
      if (existingKeys.has(key)) continue;
      existingKeys.add(key);
      toAdd.push({
        id: `cd-char-${ch.id}`,
        title,
        emoji: ch.emoji || '🎂',
        date: iso,
        repeatYearly: true,
        category: 'character',
        note: `Ngày sinh nhật của nhân vật ${ch.name} trong Tiệm Bánh Giấc Mơ`,
        claimedYears: [],
        createdAt: Date.now(),
      });
    }
    if (toAdd.length === 0) {
      pushToast('Tất cả sinh nhật nhân vật có ngày hợp lệ đã nằm trong lịch rồi nhé!', 'info');
      return;
    }
    commitGarden((prev) => ({
      ...prev,
      countdowns: [...toAdd, ...prev.countdowns],
    }));
    bakeryAudio.playChime(1046.5);
    pushToast(`🎂 Đã nhập ${toAdd.length} sinh nhật nhân vật vào Lịch Kỷ Niệm!`, 'sparkle');
  };

  const handleClaimCountdownGift = (item: SweetCountdownItem) => {
    const currentYear = String(new Date().getFullYear());
    if (item.claimedYears.includes(currentYear)) return;
    commitGarden((prev) => ({
      ...prev,
      countdowns: prev.countdowns.map((c) =>
        c.id === item.id ? { ...c, claimedYears: [...c.claimedYears, currentYear] } : c
      ),
    }));
    rewardActivity({
      locationId: 'countdown-celebration-gift',
      coins: 220,
      exp: 100,
      toastText: `🎉 Chúc mừng "${item.title}"! Bạn nhận được hộp quà kỷ niệm siêu ngọt!`,
    });
    bakeryAudio.playChime(1318.5);
    triggerSparkleMagicBurst({ intensity: 'grand' });
  };

  const handleDeleteCountdown = (id: string) => {
    commitGarden((prev) => ({
      ...prev,
      countdowns: prev.countdowns.filter((c) => c.id !== id),
    }));
  };

  // =========================================================================
  // TAB 5: CÂY ƯỚC NGUYỆN TREO DẢI LỤA (RIBBON WISHING TREE)
  // =========================================================================
  const [wishText, setWishText] = useState('');
  const [wishRibbonColor, setWishRibbonColor] = useState<WishRibbonItem['ribbonColor']>('rose');
  const [wishCharm, setWishCharm] = useState(WISH_CHARMS[0]);
  const [selectedWishId, setSelectedWishId] = useState<string | null>(
    () => readSweetGardenLocalState().wishes[0]?.id || null
  );

  const selectedWish = useMemo(
    () => garden.wishes.find((w) => w.id === selectedWishId) || garden.wishes[0] || null,
    [garden.wishes, selectedWishId]
  );

  const handleTieWishRibbon = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = wishText.trim();
    if (!text) {
      pushToast('Hãy viết điều ước ngọt ngào trước khi buộc lên cây nhé 🌸', 'info');
      return;
    }
    const newWish: WishRibbonItem = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: userDisplayName,
      text,
      ribbonColor: wishRibbonColor,
      charm: wishCharm,
      blessings: 1,
      createdAt: Date.now(),
      slotIndex: garden.wishes.length % 12,
    };

    commitGarden((prev) => ({
      ...prev,
      wishes: mergeWishRibbons([newWish], prev.wishes),
    }));
    setSelectedWishId(newWish.id);
    setWishText('');

    try {
      await fetch('/api/sweet-garden/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newWish),
      });
    } catch {
      // Saved locally
    }

    rewardActivity({
      locationId: 'wishing-tree-tie',
      coins: 100,
      exp: 50,
      toastText: '🌸 Đã buộc dải lụa điều ước lên tán hoa anh đào!',
    });
    bakeryAudio.playChime(1174.66);
    triggerSparkleMagicBurst({ intensity: 'grand' });
  };

  const handleBlessWish = async (wish: WishRibbonItem) => {
    commitGarden((prev) => ({
      ...prev,
      wishes: prev.wishes.map((w) =>
        w.id === wish.id ? { ...w, blessings: (w.blessings || 0) + 1 } : w
      ),
    }));
    bakeryAudio.playChime(1396.91);
    pushToast(`✨ Bạn vừa thả tia lấp lánh chúc phúc cho điều ước của ${wish.author}!`, 'sparkle');

    try {
      await fetch(`/api/sweet-garden/wishes/${encodeURIComponent(wish.id)}/bless`, {
        method: 'POST',
      });
    } catch {
      // Saved locally
    }
  };

  const handleDeleteWish = async (wishId: string) => {
    commitGarden((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((w) => w.id !== wishId),
    }));
    try {
      await fetch(`/api/sweet-garden/wishes/${encodeURIComponent(wishId)}`, {
        method: 'DELETE',
      });
    } catch {
      // Ignored
    }
  };

  // =========================================================================
  // TAB 6: NHẬT KÝ TÂM TRẠNG KEM NGỌT (MOOD JAR)
  // =========================================================================
  const currentMonthKey = getMonthKey();
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey);
  const existingTodayMood = garden.moodEntries[todayKey];
  const [pickedMoodId, setPickedMoodId] = useState<string>(existingTodayMood?.moodId || MOOD_FLAVORS[0].id);
  const [moodNote, setMoodNote] = useState<string>(existingTodayMood?.note || '');
  const [selectedJarEntryKey, setSelectedJarEntryKey] = useState<string | null>(todayKey);

  const monthMoodEntries = useMemo(() => {
    return Object.values(garden.moodEntries)
      .filter((e) => e.dateKey.startsWith(selectedMonthKey))
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }, [garden.moodEntries, selectedMonthKey]);

  const selectedJarEntry: MoodJarEntry | null = useMemo(() => {
    if (selectedJarEntryKey && garden.moodEntries[selectedJarEntryKey]?.dateKey.startsWith(selectedMonthKey)) {
      return garden.moodEntries[selectedJarEntryKey];
    }
    return monthMoodEntries[monthMoodEntries.length - 1] || null;
  }, [garden.moodEntries, selectedJarEntryKey, selectedMonthKey, monthMoodEntries]);

  const claimedForMonth = garden.claimedMoodMilestones[selectedMonthKey] || [];

  const handleDropMoodScoop = (e: React.FormEvent) => {
    e.preventDefault();
    const isFirstLogToday = !garden.moodEntries[todayKey];
    const flavor = MOOD_FLAVORS.find((f) => f.id === pickedMoodId) || MOOD_FLAVORS[0];
    const entry: MoodJarEntry = {
      dateKey: todayKey,
      moodId: flavor.id,
      note: moodNote.trim(),
      createdAt: Date.now(),
    };
    commitGarden((prev) => ({
      ...prev,
      moodEntries: {
        ...prev.moodEntries,
        [todayKey]: entry,
      },
    }));
    setSelectedMonthKey(currentMonthKey);
    setSelectedJarEntryKey(todayKey);
    bakeryAudio.playChime(1046.5);

    if (isFirstLogToday) {
      rewardActivity({
        locationId: 'mood-jar-daily',
        coins: 95,
        exp: 45,
        toastText: `🍨 Đã thả viên ${flavor.scoopName} vào Hũ Tâm Trạng hôm nay!`,
      });
    } else {
      pushToast(`🍨 Đã cập nhật viên ${flavor.scoopName} cho ngày hôm nay!`, 'sparkle');
    }
  };

  const handleClaimMoodMilestone = (daysTarget: number, coins: number, exp: number) => {
    if (monthMoodEntries.length < daysTarget) return;
    if (claimedForMonth.includes(daysTarget)) return;
    commitGarden((prev) => ({
      ...prev,
      claimedMoodMilestones: {
        ...prev.claimedMoodMilestones,
        [selectedMonthKey]: [...(prev.claimedMoodMilestones[selectedMonthKey] || []), daysTarget],
      },
    }));
    rewardActivity({
      locationId: `mood-jar-milestone-${daysTarget}`,
      coins,
      exp,
      toastText: `🫙 Chúc mừng mốc ${daysTarget} ngày lưu Hũ Kem Tâm Trạng!`,
    });
    bakeryAudio.playChime(1318.5);
    triggerSparkleMagicBurst({ intensity: 'grand' });
  };

  const tabs: Array<{ id: SweetGardenTab; label: string; emoji: string; badge?: number }> = [
    { id: 'friendship', label: 'Bánh Tình Bạn', emoji: '🎂', badge: unreadReceivedCount },
    { id: 'letters', label: 'Hộp Thư Tình', emoji: '💌', badge: hasOpenedTodayLetter ? 0 : 1 },
    { id: 'decorator', label: 'Thiết Kế Bánh', emoji: '🧁' },
    { id: 'countdown', label: 'Lịch Kỷ Niệm', emoji: '📅' },
    { id: 'wishes', label: 'Cây Ước Nguyện', emoji: '🌸' },
    { id: 'mood', label: 'Hũ Tâm Trạng', emoji: '🫙' },
    { id: 'sticker-album', label: 'Sổ Sticker Tự Do', emoji: '🎀' },
    { id: 'sweet-postcard', label: 'Bưu Điện Bồ Câu', emoji: '🕊️' },
    { id: 'cotton-cloud', label: 'Bình Nuôi Mây', emoji: '☁️' },
    { id: 'spirit-closet', label: 'Tủ Đồ Linh Thú', emoji: '👗' },
    { id: 'day-night-garden', label: 'Vườn Ngày & Đêm', emoji: '🥀' },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* HEADER BANNER */}
      <section className="bakery-card rounded-3xl p-5 sm:p-6 border border-[var(--tbgm-border)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--tbgm-text)] leading-tight">
              🌸 Vườn Ngọt Ngào &amp; Bánh Tình Bạn
            </h1>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed">
              Tặng bánh bạn bè · Hộp thư tình &amp; Bưu điện bồ câu · Thiết kế bánh · Sổ sticker · Bình nuôi mây kẹo bông · Tủ đồ linh thú · Vườn Hoa Hồng Gai &amp; Nấm Ngày/Đêm · Cây ước nguyện &amp; Hũ tâm trạng.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('home')}
            aria-label="Quay về trang chủ"
            className="w-11 h-11 rounded-2xl border border-[var(--tbgm-border)] hover:border-rose-400 bg-white/80 dark:bg-black/25 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* HORIZONTAL SEGMENTED TAB BAR (Touch-friendly 44px+) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bakery-btn-primary shadow-sm'
                    : 'border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 text-[var(--tbgm-text)] hover:border-rose-300'
                }`}
              >
                <span aria-hidden="true">{t.emoji}</span>
                <span>{t.label}</span>
                {typeof t.badge === 'number' && t.badge > 0 && (
                  <span
                    className={`ml-0.5 text-[11px] font-mono-num font-extrabold ${
                      active ? 'text-white' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    ({t.badge})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* TAB 1: BÁNH TÌNH BẠN (FRIENDSHIP CAKES)                             */}
      {/* =================================================================== */}
      {activeTab === 'friendship' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT: FRIENDS LIST */}
            <div className="lg:col-span-5 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                    Danh sách Bạn Bè
                  </h2>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    {garden.friends.length} người bạn trong tiệm bánh
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddFriend((v) => !v)}
                  className="min-h-[44px] px-3.5 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-[var(--tbgm-primary)]" />
                  <span>{showAddFriend ? 'Đóng' : 'Thêm bạn'}</span>
                </button>
              </div>

              {showAddFriend && (
                <form
                  onSubmit={handleAddFriend}
                  className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/25 p-3.5 space-y-3"
                >
                  <input
                    type="text"
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                    placeholder="Tên bạn bè (ví dụ: Minh Thư, Bé Mây...)"
                    maxLength={40}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
                  />
                  <input
                    type="text"
                    value={newFriendNick}
                    onChange={(e) => setNewFriendNick(e.target.value)}
                    placeholder="Biệt danh thân thương (tuỳ chọn)"
                    maxLength={40}
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {FRIEND_AVATAR_CHOICES.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNewFriendAvatar(em)}
                        className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center cursor-pointer transition-all ${
                          newFriendAvatar === em
                            ? 'bg-rose-500 text-white scale-105 shadow-xs'
                            : 'bg-white/80 dark:bg-zinc-900 border border-[var(--tbgm-border)]'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-xl text-sm font-bold bakery-btn-primary cursor-pointer"
                  >
                    Lưu bạn mới ♡
                  </button>
                </form>
              )}

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {garden.friends.map((friend) => {
                  const isSel = selectedFriend?.id === friend.id;
                  return (
                    <div
                      key={friend.id}
                      onClick={() => setSelectedFriendId(friend.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedFriendId(friend.id);
                        }
                      }}
                      className={`w-full rounded-2xl p-3 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isSel
                          ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/35 shadow-xs'
                          : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 hover:border-rose-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-rose-100/80 dark:bg-rose-900/50 flex items-center justify-center text-2xl shrink-0">
                          {friend.avatar}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[var(--tbgm-text)] truncate">
                            {friend.name}
                          </div>
                          <div className="text-xs text-[var(--tbgm-muted)] truncate">
                            {friend.nickname} · ♥ {friend.affection}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isSel && (
                          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                            Đang chọn
                          </span>
                        )}
                        {!friend.isPresetBuddy && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveFriend(friend.id);
                            }}
                            aria-label={`Gỡ ${friend.name}`}
                            className="w-9 h-9 rounded-xl border border-transparent hover:border-rose-300 text-[var(--tbgm-muted)] hover:text-rose-600 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleSurpriseBuddyCake}
                className="w-full min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-bold border border-rose-300 dark:border-rose-800 bg-rose-50/75 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100/80 dark:hover:bg-rose-950/50 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>Nhận bánh bất ngờ từ bạn bè ngay!</span>
              </button>
            </div>

            {/* RIGHT: SEND FRIENDSHIP CAKE COMPOSER */}
            <form
              onSubmit={(e) => void handleSendFriendshipCake(e)}
              className="lg:col-span-7 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                    Gói &amp; Tặng Bánh Tình Bạn 🎀
                  </h2>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    {selectedFriend
                      ? `Người nhận: ${selectedFriend.avatar} ${selectedFriend.name}${selectedFriend.isPresetBuddy ? ' · Sẽ nướng bánh tặng lại bạn ngay!' : ''}`
                      : 'Chọn một người bạn ở cột bên trái'}
                  </p>
                </div>
                {activeCakeOption && (
                  <MiniFriendshipCakeSvg
                    spongeColor={activeCakeOption.spongeColor}
                    frostingColor={activeCakeOption.frostingColor}
                    ribbonColor={
                      (RIBBON_COLORS.find((r) => r.id === giftRibbonId) || RIBBON_COLORS[0]).hex
                    }
                    size={58}
                  />
                )}
              </div>

              {/* Cake selector grid */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--tbgm-muted)]">
                  Chọn mẫu bánh ảo (bao gồm cả bánh bạn tự thiết kế)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {selectableGiftCakes.slice(0, 8).map((c) => {
                    const active = activeCakeOption?.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCakeSource(c.id)}
                        className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer min-h-[72px] ${
                          active
                            ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/40 shadow-xs'
                            : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 hover:border-rose-300'
                        }`}
                      >
                        <div className="text-xl leading-none mb-1">{c.emoji}</div>
                        <div className="text-xs font-bold text-[var(--tbgm-text)] line-clamp-2 leading-snug">
                          {c.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ribbon color */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--tbgm-muted)]">
                  Màu ruy-băng gói hộp
                </label>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_COLORS.map((rb) => {
                    const active = giftRibbonId === rb.id;
                    return (
                      <button
                        key={rb.id}
                        type="button"
                        onClick={() => setGiftRibbonId(rb.id)}
                        className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-2 cursor-pointer transition-all ${
                          active
                            ? 'border-neutral-900 dark:border-white scale-[1.02]'
                            : 'border-[var(--tbgm-border)]'
                        }`}
                        style={{ backgroundColor: rb.bg, color: rb.text }}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: rb.hex }}
                        />
                        <span>{rb.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sweet Message */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--tbgm-muted)]">
                  Lời nhắn ngọt ngào kẹp trong hộp bánh
                </label>
                <textarea
                  rows={3}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  maxLength={220}
                  placeholder="Viết vài lời dễ thương gửi đến bạn bè... (để trống tiệm sẽ giúp bạn viết thiệp sẵn ♡)"
                  className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-zinc-900 text-sm text-[var(--tbgm-text)] focus:outline-none focus:border-rose-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedFriend || sendingCake}
                className="w-full min-h-[48px] px-6 rounded-2xl text-sm font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>
                  {sendingCake
                    ? 'Đang gói hộp bánh...'
                    : `Gửi Bánh Tình Bạn cho ${selectedFriend?.name || 'bạn bè'} 🎀`}
                </span>
              </button>
            </form>
          </div>

          {/* INBOX & SENT HISTORY */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* HỘP BÁNH ĐÃ NHẬN */}
            <div className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                  🎁 Hộp Bánh Đã Nhận
                </h3>
                <span className="text-xs font-mono-num font-bold text-rose-600 dark:text-rose-400">
                  {unreadReceivedCount > 0 ? `${unreadReceivedCount} hộp chưa mở` : `${receivedCakes.length} hộp`}
                </span>
              </div>

              {receivedCakes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-6 text-center space-y-2">
                  <div className="text-3xl">🧁</div>
                  <p className="text-sm font-semibold text-[var(--tbgm-text)]">
                    Chưa có chiếc bánh nào trong hộp nhận
                  </p>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Thử gửi bánh cho Bé Thỏ Melody hoặc bấm “Nhận bánh bất ngờ” để xem thông báo ngọt ngào nhé!
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {receivedCakes.map((cake) => {
                    const isUnopened = !cake.openedAt;
                    return (
                      <div
                        key={cake.id}
                        className={`rounded-2xl p-4 border space-y-3 ${
                          isUnopened
                            ? 'border-rose-400 bg-rose-50/85 dark:bg-rose-950/35'
                            : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <MiniFriendshipCakeSvg
                            spongeColor={cake.spongeColor}
                            frostingColor={cake.frostingColor}
                            ribbonColor={cake.ribbonColor}
                            size={54}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm text-[var(--tbgm-text)]">
                              {cake.fromAvatar} {cake.fromName} tặng {cake.cakeName}
                            </div>
                            <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                              {formatRelativeTime(cake.createdAt)} ·{' '}
                              {isUnopened ? 'Chưa mở hộp' : 'Đã mở & cảm ơn ♥'}
                            </div>
                            <p className="mt-2 text-xs sm:text-sm text-[var(--tbgm-text)] leading-relaxed">
                              “{cake.message}”
                            </p>
                          </div>
                        </div>

                        {isUnopened ? (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={inboxThankDrafts[cake.id] || ''}
                              onChange={(e) =>
                                setInboxThankDrafts((prev) => ({
                                  ...prev,
                                  [cake.id]: e.target.value,
                                }))
                              }
                              placeholder="Lời cảm ơn ngọt ngào..."
                              className="flex-1 h-11 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs sm:text-sm text-[var(--tbgm-text)]"
                            />
                            <button
                              type="button"
                              onClick={() => void handleOpenInboxCake(cake)}
                              className="min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Heart className="w-4 h-4" />
                              <span>Mở &amp; Cảm Ơn</span>
                            </button>
                          </div>
                        ) : (
                          cake.thankNote && (
                            <div className="text-xs text-rose-700 dark:text-rose-300 font-medium pt-1 border-t border-[var(--tbgm-border)]">
                              Lời cảm ơn của bạn: “{cake.thankNote}”
                            </div>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* LỊCH SỬ BÁNH ĐÃ TẶNG */}
            <div className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                  🎀 Lịch Sử Bánh Đã Tặng
                </h3>
                <span className="text-xs font-mono-num text-[var(--tbgm-muted)]">
                  {sentCakes.length} chiếc
                </span>
              </div>

              {sentCakes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-6 text-center space-y-2">
                  <div className="text-3xl">🎀</div>
                  <p className="text-sm font-semibold text-[var(--tbgm-text)]">
                    Bạn chưa gửi chiếc bánh tình bạn nào
                  </p>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Chọn một vị bánh thật xinh phía trên để gửi tặng bạn bè ngay nhé!
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {sentCakes.map((cake) => (
                    <div
                      key={cake.id}
                      className="rounded-2xl p-3.5 border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 flex items-start gap-3"
                    >
                      <MiniFriendshipCakeSvg
                        spongeColor={cake.spongeColor}
                        frostingColor={cake.frostingColor}
                        ribbonColor={cake.ribbonColor}
                        size={48}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-[var(--tbgm-text)] truncate">
                          Gửi tới {cake.toName} · {cake.cakeName}
                        </div>
                        <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                          {formatRelativeTime(cake.createdAt)}
                        </div>
                        <p className="mt-1.5 text-xs text-[var(--tbgm-text)]/90 leading-relaxed">
                          “{cake.message}”
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: HỘP THƯ TÌNH & LỜI NHẮN BÍ MẬT THEO MÙA (LOVE CAPSULE)       */}
      {/* =================================================================== */}
      {activeTab === 'letters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: DAILY SEALED ENVELOPE & LETTER READER */}
          <div className="lg:col-span-7 space-y-5">
            {!hasOpenedTodayLetter ? (
              <div className="bakery-card rounded-3xl p-6 sm:p-8 border-2 border-rose-300/80 text-center space-y-5">
                <div
                  className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-4xl shadow-md"
                  style={{ backgroundColor: `${seasonMeta.sealColor}24`, border: `2px solid ${seasonMeta.sealColor}` }}
                >
                  💌
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    {seasonMeta.label} · Thư Tay Hôm Nay ({todayKey})
                  </div>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--tbgm-text)]">
                    Bạn có một phong thư niêm phong con dấu sáp!
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] max-w-md mx-auto leading-relaxed">
                    Một nhân vật trong Tiệm Bánh Giấc Mơ vừa gửi thư tay kèm món bánh nhỏ dành riêng cho ngày hôm nay.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleUnsealDailyLetter}
                  className="min-h-[48px] px-7 rounded-full text-sm font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <MailOpen className="w-4 h-4" />
                  <span>Bóc Con Dấu Sáp Hôm Nay 💌</span>
                </button>
              </div>
            ) : (
              <div className="bakery-card rounded-3xl p-4 sm:p-5 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center text-2xl shrink-0">
                    💌
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[var(--tbgm-text)]">
                      Đã bóc thư tay ngày {todayKey}
                    </div>
                    <div className="text-xs text-[var(--tbgm-muted)]">
                      {seasonMeta.label} · Hẹn bạn ngày mai lại nhận phong thư mới nhé ♡
                    </div>
                  </div>
                </div>
                <Check className="w-5 h-5 text-emerald-500 shrink-0" />
              </div>
            )}

            {activeLetter && (
              <article className="bakery-card rounded-3xl p-6 sm:p-7 border border-rose-200/90 dark:border-rose-900/60 bg-rose-50/45 dark:bg-rose-950/20 space-y-4">
                <div className="flex items-center gap-3.5">
                  {activeLetter.senderAvatar ? (
                    <img
                      src={activeLetter.senderAvatar}
                      alt={activeLetter.senderName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-white dark:bg-zinc-900 border border-rose-200 flex items-center justify-center text-3xl shrink-0">
                      {activeLetter.senderEmoji}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      {activeLetter.seasonLabel} · {activeLetter.dateKey}
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-[var(--tbgm-text)] leading-snug">
                      {activeLetter.title}
                    </h3>
                    <div className="text-xs text-[var(--tbgm-muted)]">
                      Người gửi: {activeLetter.senderName}
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[var(--tbgm-text)] leading-relaxed whitespace-pre-line border-t border-b border-rose-200/70 dark:border-rose-900/40 py-4">
                  {activeLetter.body}
                </p>

                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="font-bold text-[var(--tbgm-text)]">
                    Quà bánh kẹp theo thư: {activeLetter.pastryEmoji} {activeLetter.pastryGift}
                  </div>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold shrink-0">
                    Đã lưu vào Album ♡
                  </span>
                </div>
              </article>
            )}
          </div>

          {/* RIGHT: PERMANENT LOVE LETTER ALBUM */}
          <div className="lg:col-span-5 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                📖 Album Thư Tay ({garden.loveLetters.length})
              </h2>
              <Mail className="w-4 h-4 text-[var(--tbgm-primary)]" />
            </div>

            {garden.loveLetters.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-6 text-center space-y-2">
                <div className="text-3xl">✉️</div>
                <p className="text-sm font-semibold text-[var(--tbgm-text)]">Album thư vẫn đang chờ lá đầu tiên</p>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Bóc con dấu sáp hôm nay để cất giữ bức thư kỷ niệm đầu tiên vào cuốn sổ nhé!
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {garden.loveLetters.map((letter) => {
                  const isSel = activeLetter?.id === letter.id;
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => setSelectedLetterId(letter.id)}
                      className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/35'
                          : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 hover:border-rose-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs sm:text-sm text-[var(--tbgm-text)] truncate">
                          {letter.senderEmoji} {letter.senderName}
                        </span>
                        <span className="text-[11px] font-mono-num text-[var(--tbgm-muted)] shrink-0">
                          {letter.dateKey}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--tbgm-muted)] truncate mt-1">
                        {letter.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: TỦ TỰ THIẾT KẾ BÁNH SINH NHẬT (CAKE DECORATOR)               */}
      {/* =================================================================== */}
      {activeTab === 'decorator' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT: LIVE CAKE STAGE */}
            <div className="lg:col-span-5 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
              <div className="rounded-3xl bg-gradient-to-b from-rose-50/90 to-white dark:from-rose-950/30 dark:to-zinc-900 border border-rose-200/70 dark:border-rose-900/50 p-4 flex flex-col items-center">
                <CakeDecoratorSvg
                  spongeId={spongeId}
                  frostingId={frostingId}
                  toppingIds={toppingIds}
                  candleNumber={candleNumber}
                  ribbonId={cakeRibbonId}
                  dedication={cakeDedication}
                  size={235}
                />
                <div className="mt-2 font-display font-bold text-base text-[var(--tbgm-text)] text-center">
                  {cakeName.trim() || 'Bánh Sinh Nhật Tự Thiết Kế'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={cakeName}
                  onChange={(e) => setCakeName(e.target.value)}
                  maxLength={36}
                  placeholder="Tên chiếc bánh..."
                  className="sm:col-span-2 h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
                />
                <input
                  type="text"
                  value={candleNumber}
                  onChange={(e) => setCandleNumber(e.target.value.replace(/[^0-9A-Za-z♡]/g, '').slice(0, 3))}
                  placeholder="Số nến"
                  className="h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-center font-mono-num text-[var(--tbgm-text)]"
                />
              </div>

              <input
                type="text"
                value={cakeDedication}
                onChange={(e) => setCakeDedication(e.target.value)}
                maxLength={18}
                placeholder="Dòng chữ trên tấm socola (tối đa 18 ký tự)..."
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
              />
            </div>

            {/* RIGHT: INGREDIENT CUSTOMIZER */}
            <div className="lg:col-span-7 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-5">
              {/* Sponge */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)]">
                  1. Cốt bánh bông lan
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DECORATOR_SPONGES.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSpongeId(sp.id)}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                        spongeId === sp.id
                          ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40'
                          : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border shrink-0"
                        style={{ backgroundColor: sp.fill, borderColor: sp.shade }}
                      />
                      <span className="truncate">{sp.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Frosting */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)]">
                  2. Lớp kem phủ tan chảy
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DECORATOR_FROSTINGS.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setFrostingId(fr.id)}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                        frostingId === fr.id
                          ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40'
                          : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full border border-neutral-300 shrink-0"
                        style={{ backgroundColor: fr.color }}
                      />
                      <span className="truncate">{fr.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toppings */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)]">
                  3. Trang trí topping (chọn nhiều)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DECORATOR_TOPPINGS.map((tp) => {
                    const active = toppingIds.includes(tp.id);
                    return (
                      <button
                        key={tp.id}
                        type="button"
                        onClick={() => toggleTopping(tp.id)}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                          active
                            ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40'
                            : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20'
                        }`}
                      >
                        <span>{tp.emoji}</span>
                        <span className="truncate">{tp.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ribbon Color */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)]">
                  4. Màu nơ &amp; nến sinh nhật
                </h3>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_COLORS.map((rb) => (
                    <button
                      key={rb.id}
                      type="button"
                      onClick={() => setCakeRibbonId(rb.id)}
                      className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                        cakeRibbonId === rb.id
                          ? 'border-neutral-900 dark:border-white'
                          : 'border-[var(--tbgm-border)]'
                      }`}
                      style={{ backgroundColor: rb.bg, color: rb.text }}
                    >
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: rb.hex }} />
                      <span>{rb.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons + Gift to Character */}
              <div className="pt-2 border-t border-[var(--tbgm-border)] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveCustomCake}
                    className="min-h-[46px] px-4 rounded-2xl text-xs sm:text-sm font-bold bakery-btn-primary cursor-pointer"
                  >
                    🧁 Lưu Lên Quầy Bánh
                  </button>
                  <button
                    type="button"
                    onClick={handleSendCustomCakeToFriend}
                    className="min-h-[46px] px-4 rounded-2xl text-xs sm:text-sm font-bold border border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 cursor-pointer"
                  >
                    🎂 Gửi Làm Bánh Tình Bạn
                  </button>
                </div>

                {realCharacters.length > 0 && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={giftCharId}
                      onChange={(e) => setGiftCharId(e.target.value)}
                      aria-label="Chọn nhân vật để tặng bánh"
                      className="flex-1 h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-xs sm:text-sm font-semibold text-[var(--tbgm-text)]"
                    >
                      {realCharacters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.emoji || '🧁'} {c.name} (Thân mật ♥ {garden.charAffection[c.id] || 0})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleGiftCakeToCharacter}
                      className="min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] hover:border-rose-400 bg-white/85 dark:bg-zinc-900 text-[var(--tbgm-text)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 text-rose-500" />
                      <span>Tặng Nhân Vật</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CUSTOM CAKE GALLERY SHELF */}
          <div className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                🍰 Quầy Bánh Tự Thiết Kế ({garden.customCakes.length})
              </h2>
              <span className="text-xs text-[var(--tbgm-muted)]">
                Dùng được ngay để tặng bạn bè
              </span>
            </div>

            {garden.customCakes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--tbgm-border)] p-6 text-center text-xs sm:text-sm text-[var(--tbgm-muted)]">
                Chưa có chiếc bánh nào trên quầy — hãy chọn cốt bánh &amp; topping rồi bấm “Lưu Lên Quầy Bánh” nhé!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {garden.customCakes.map((cc) => (
                  <div
                    key={cc.id}
                    className="rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 p-3.5 flex flex-col items-center text-center space-y-2"
                  >
                    <CakeDecoratorSvg
                      spongeId={cc.spongeId}
                      frostingId={cc.frostingId}
                      toppingIds={cc.toppingIds}
                      candleNumber={cc.candleNumber}
                      ribbonId={cc.ribbonId}
                      dedication={cc.dedication}
                      size={112}
                    />
                    <div className="font-bold text-sm text-[var(--tbgm-text)] line-clamp-1">
                      {cc.name}
                    </div>
                    {cc.giftedToName && (
                      <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                        Đã tặng {cc.giftedToName} ♥
                      </div>
                    )}
                    <div className="w-full pt-1 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCakeSource(`custom:${cc.id}`);
                          setActiveTab('friendship');
                        }}
                        className="flex-1 min-h-[38px] px-2.5 rounded-xl text-xs font-bold border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        Tặng bạn
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomCake(cc.id)}
                        aria-label={`Xoá ${cc.name}`}
                        className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] text-[var(--tbgm-muted)] hover:text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: LỊCH KỶ NIỆM & ĐẾM NGÀY ĐẶC BIỆT (SWEET COUNTDOWN)           */}
      {/* =================================================================== */}
      {activeTab === 'countdown' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: ADD FORM */}
          <form
            onSubmit={handleAddCountdown}
            className="lg:col-span-5 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4 h-fit"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                📅 Thêm Ngày Đặc Biệt
              </h2>
              <CalendarHeart className="w-5 h-5 text-[var(--tbgm-primary)]" />
            </div>

            <input
              type="text"
              value={cdTitle}
              onChange={(e) => setCdTitle(e.target.value)}
              maxLength={60}
              placeholder="Tên ngày kỷ niệm / sinh nhật..."
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="date"
                value={cdDate}
                onChange={(e) => setCdDate(e.target.value)}
                className="h-11 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
              />
              <select
                value={cdCategory}
                onChange={(e) => setCdCategory(e.target.value as SweetCountdownItem['category'])}
                className="h-11 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
              >
                <option value="anniversary">Kỷ niệm</option>
                <option value="birthday">Sinh nhật</option>
                <option value="character">Nhân vật</option>
                <option value="special">Ngày đặc biệt</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COUNTDOWN_EMOJI_CHOICES.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setCdEmoji(em)}
                  className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center cursor-pointer ${
                    cdEmoji === em
                      ? 'bg-rose-500 text-white shadow-xs'
                      : 'bg-white/80 dark:bg-zinc-900 border border-[var(--tbgm-border)]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={cdNote}
              onChange={(e) => setCdNote(e.target.value)}
              maxLength={120}
              placeholder="Ghi chú nhỏ (tuỳ chọn)..."
              className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
            />

            <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[var(--tbgm-text)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={cdRepeat}
                onChange={(e) => setCdRepeat(e.target.checked)}
                className="w-4 h-4 accent-rose-500"
              />
              <span>Lặp lại mỗi năm (như sinh nhật / ngày kỷ niệm)</span>
            </label>

            <div className="space-y-2">
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-2xl text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Lưu Vào Lịch Kỷ Niệm</span>
              </button>
              {realCharacters.length > 0 && (
                <button
                  type="button"
                  onClick={handleImportCharBirthdays}
                  className="w-full min-h-[44px] rounded-2xl text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] hover:border-rose-400 bg-white/80 dark:bg-black/25 text-[var(--tbgm-text)] cursor-pointer"
                >
                  🎂 Nhập sinh nhật từ Kho Nhân Vật
                </button>
              )}
            </div>
          </form>

          {/* RIGHT: COUNTDOWN CARDS */}
          <div className="lg:col-span-7 space-y-3.5">
            {sortedCountdowns.length === 0 ? (
              <div className="bakery-card rounded-3xl p-8 text-center border border-[var(--tbgm-border)] text-sm text-[var(--tbgm-muted)]">
                Chưa có sự kiện nào — thêm ngày đặc biệt của bạn bên trái nhé!
              </div>
            ) : (
              sortedCountdowns.map(({ item, calc }) => {
                const currentYear = String(new Date().getFullYear());
                const claimedThisYear = item.claimedYears.includes(currentYear);
                return (
                  <div
                    key={item.id}
                    className={`bakery-card rounded-3xl p-4 sm:p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      calc.isToday
                        ? 'border-rose-400 bg-rose-50/85 dark:bg-rose-950/35'
                        : 'border-[var(--tbgm-border)]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-rose-900/50 flex items-center justify-center text-2xl shrink-0">
                        {item.emoji}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-base text-[var(--tbgm-text)]">
                          {item.title}
                        </h3>
                        <div className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                          Ngày {calc.targetDateLabel} {item.repeatYearly ? '· Hằng năm' : ''}
                        </div>
                        {item.note && (
                          <p className="text-xs text-[var(--tbgm-text)]/85 mt-1">{item.note}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {calc.isToday ? (
                        claimedThisYear ? (
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            Đã nhận quà hôm nay 🎉
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleClaimCountdownGift(item)}
                            className="min-h-[44px] px-4 rounded-2xl text-xs font-extrabold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Gift className="w-4 h-4" />
                            <span>Nhận Quà Hôm Nay 🎉</span>
                          </button>
                        )
                      ) : (
                        <div className="text-right">
                          <div className="font-mono-num font-extrabold text-xl text-[var(--tbgm-primary)] leading-none">
                            {calc.isPast ? `${Math.abs(calc.daysLeft)} ngày trước` : `Còn ${calc.daysLeft} ngày`}
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteCountdown(item.id)}
                        aria-label={`Xoá ${item.title}`}
                        className="w-10 h-10 rounded-xl border border-transparent hover:border-rose-300 text-[var(--tbgm-muted)] hover:text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: CÂY ƯỚC NGUYỆN TREO DẢI LỤA (RIBBON WISHING TREE)            */}
      {/* =================================================================== */}
      {activeTab === 'wishes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT: INTERACTIVE TREE & SELECTED RIBBON */}
            <div className="lg:col-span-7 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                    🌸 Tán Hoa Anh Đào Ước Nguyện
                  </h2>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Chạm vào bất kỳ dải lụa nào trên tán cây để đọc và thả tia lấp lánh chúc phúc
                  </p>
                </div>
                <span className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)] shrink-0">
                  {garden.wishes.length} dải lụa
                </span>
              </div>

              <WishingTreeSvg
                wishes={garden.wishes}
                selectedWishId={selectedWish?.id || null}
                onSelectWish={(w) => setSelectedWishId(w.id)}
              />

              {selectedWish && (
                <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      {selectedWish.charm} Điều ước của {selectedWish.author} ·{' '}
                      {formatRelativeTime(selectedWish.createdAt)}
                    </div>
                    <p className="text-sm font-medium text-[var(--tbgm-text)] leading-relaxed">
                      “{selectedWish.text}”
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleBlessWish(selectedWish)}
                    className="min-h-[44px] px-4 rounded-2xl text-xs font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Chúc Phúc ({selectedWish.blessings})</span>
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT: TIE NEW WISH FORM */}
            <form
              onSubmit={(e) => void handleTieWishRibbon(e)}
              className="lg:col-span-5 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4 h-fit"
            >
              <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                🎀 Buộc Dải Lụa Điều Ước
              </h2>

              <textarea
                rows={4}
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                maxLength={220}
                placeholder="Viết điều ước thầm kín hoặc lời chúc ngọt ngào của bạn lên dải lụa..."
                className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)] focus:outline-none focus:border-rose-400 resize-none"
              />

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--tbgm-muted)]">Màu dải lụa</label>
                <div className="flex flex-wrap gap-2">
                  {RIBBON_COLORS.map((rb) => (
                    <button
                      key={rb.id}
                      type="button"
                      onClick={() => setWishRibbonColor(rb.id)}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                        wishRibbonColor === rb.id
                          ? 'border-neutral-900 dark:border-white'
                          : 'border-[var(--tbgm-border)]'
                      }`}
                      style={{ backgroundColor: rb.bg, color: rb.text }}
                    >
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: rb.hex }} />
                      <span>{rb.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[var(--tbgm-muted)]">Mặt charm treo kèm</label>
                <div className="flex flex-wrap gap-1.5">
                  {WISH_CHARMS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setWishCharm(ch)}
                      className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center cursor-pointer ${
                        wishCharm === ch
                          ? 'bg-rose-500 text-white shadow-xs'
                          : 'bg-white/80 dark:bg-zinc-900 border border-[var(--tbgm-border)]'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-2xl text-sm font-extrabold bakery-btn-primary cursor-pointer"
              >
                🌸 Buộc Lên Cây Ước Nguyện
              </button>
            </form>
          </div>

          {/* ALL RIBBONS LIST */}
          <div className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--tbgm-text)]">
              Tất cả dải lụa đang đung đưa ({garden.wishes.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {garden.wishes.map((w) => {
                const col = RIBBON_COLORS.find((r) => r.id === w.ribbonColor) || RIBBON_COLORS[0];
                return (
                  <div
                    key={w.id}
                    className="rounded-2xl p-3.5 border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="truncate text-[var(--tbgm-text)]">
                          {w.charm} {w.author}
                        </span>
                        <span className="text-[var(--tbgm-muted)] font-normal shrink-0">
                          · {formatRelativeTime(w.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--tbgm-text)] leading-relaxed">
                        “{w.text}”
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleBlessWish(w)}
                        className="min-h-[38px] px-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        ✨ {w.blessings}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteWish(w.id)}
                        aria-label="Gỡ dải lụa"
                        className="w-9 h-9 rounded-xl text-[var(--tbgm-muted)] hover:text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: NHẬT KÝ TÂM TRẠNG KEM NGỌT (MOOD JAR)                        */}
      {/* =================================================================== */}
      {activeTab === 'mood' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: MASON JAR VISUAL & MONTH VIEW */}
          <div className="lg:col-span-5 bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedMonthKey((k) => shiftMonthKey(k, -1))}
                aria-label="Tháng trước"
                className="w-10 h-10 rounded-xl border border-[var(--tbgm-border)] flex items-center justify-center cursor-pointer hover:border-rose-400"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center">
                <div className="font-display font-bold text-base text-[var(--tbgm-text)]">
                  Hũ Kem Tháng {selectedMonthKey.split('-')[1]}/{selectedMonthKey.split('-')[0]}
                </div>
                <div className="text-xs text-[var(--tbgm-muted)]">
                  {monthMoodEntries.length} viên kem tâm trạng đã lưu
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMonthKey((k) => shiftMonthKey(k, 1))}
                aria-label="Tháng sau"
                className="w-10 h-10 rounded-xl border border-[var(--tbgm-border)] flex items-center justify-center cursor-pointer hover:border-rose-400"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <MoodJarSvg
              entries={monthMoodEntries}
              selectedDateKey={selectedJarEntry?.dateKey || null}
              onSelectEntry={(entry) => setSelectedJarEntryKey(entry.dateKey)}
            />

            {selectedJarEntry && (() => {
              const fl =
                MOOD_FLAVORS.find((f) => f.id === selectedJarEntry.moodId) || MOOD_FLAVORS[0];
              return (
                <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 p-3.5 space-y-1">
                  <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                    Ngày {selectedJarEntry.dateKey} · {fl.emoji} {fl.label} ({fl.scoopName})
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-text)] leading-relaxed">
                    {selectedJarEntry.note || fl.message}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* RIGHT: DAILY CHECK-IN & MILESTONES */}
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={handleDropMoodScoop}
              className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-4"
            >
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--tbgm-text)]">
                  🍨 Tâm trạng hôm nay của bạn có vị gì?
                </h2>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Chọn 1 viên kem cho ngày {todayKey} để thả vào hũ thủy tinh kỷ niệm
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MOOD_FLAVORS.map((fl) => {
                  const active = pickedMoodId === fl.id;
                  return (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setPickedMoodId(fl.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer min-h-[76px] ${
                        active
                          ? 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40 shadow-xs'
                          : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-300'
                      }`}
                    >
                      <div className="text-xl leading-none mb-1">{fl.emoji}</div>
                      <div className="font-bold text-xs text-[var(--tbgm-text)]">{fl.label}</div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                        {fl.scoopName}
                      </div>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={moodNote}
                onChange={(e) => setMoodNote(e.target.value)}
                maxLength={160}
                placeholder="Ghi lại 1 dòng nhỏ về ngày hôm nay (tuỳ chọn)..."
                className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)]"
              />

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-2xl text-sm font-extrabold bakery-btn-primary cursor-pointer"
              >
                {existingTodayMood
                  ? '🍨 Cập Nhật Viên Kem Hôm Nay'
                  : '🍨 Thả Viên Kem Vào Hũ Hôm Nay'}
              </button>
            </form>

            {/* MONTHLY MILESTONES */}
            <div className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[var(--tbgm-text)]">
                  🎁 Mốc Quà Hũ Kem Tháng {selectedMonthKey.split('-')[1]}
                </h3>
                <span className="text-xs font-mono-num font-bold text-[var(--tbgm-primary)]">
                  {monthMoodEntries.length}/25 ngày
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MOOD_MILESTONES.map((m) => {
                  const unlocked = monthMoodEntries.length >= m.days;
                  const claimed = claimedForMonth.includes(m.days);
                  return (
                    <button
                      key={m.days}
                      type="button"
                      disabled={!unlocked || claimed}
                      onClick={() => handleClaimMoodMilestone(m.days, m.coins, m.exp)}
                      className={`p-3 rounded-2xl border text-center space-y-1 transition-all ${
                        claimed
                          ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 opacity-80'
                          : unlocked
                            ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/40 cursor-pointer hover:-translate-y-0.5'
                            : 'border-[var(--tbgm-border)] bg-white/50 dark:bg-black/15 opacity-60'
                      }`}
                    >
                      <div className="font-mono-num font-extrabold text-sm text-[var(--tbgm-text)]">
                        {m.days} ngày
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)]">{m.label}</div>
                      <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                        {claimed ? 'Đã nhận ✓' : unlocked ? `Đổi +${m.coins}` : `+${m.coins} Dream`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {activeTab === 'sticker-album' && <CozyPastelFeatures activeId="sticker-album" />}
        {activeTab === 'sweet-postcard' && <CozyPastelFeatures activeId="sweet-postcard" />}
        {activeTab === 'cotton-cloud' && <CozyPastelFeatures activeId="cotton-cloud" />}
        {activeTab === 'spirit-closet' && <CozyPastelFeatures activeId="spirit-closet" />}
        {activeTab === 'day-night-garden' && <CreepyCuteFeatures activeId="day-night-garden" />}
      </Suspense>
    </div>
  );
};
