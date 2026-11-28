import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Sparkles, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  type FriendshipCakeGift,
  isCakeAddressedToUser,
  mergeFriendshipCakes,
  readSweetGardenLocalState,
  SWEET_GARDEN_EVENT,
  writeSweetGardenLocalState,
} from '../services/sweetGardenStore';
import { bakeryAudio } from '../utils/helpers';
import { triggerSparkleMagicBurst } from '../utils/confetti';

export const FriendshipCakeNotifier: React.FC = () => {
  const { settings, activeUserAccount, isAdmin, rewardActivity, pushToast, setRoute } = useBakery();
  const [incomingCake, setIncomingCake] = useState<FriendshipCakeGift | null>(null);
  const [thankNote, setThankNote] = useState('');
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  const userIdentity = useMemo(() => {
    const names = [
      settings.profile?.displayName || '',
      activeUserAccount?.displayName || '',
      isAdmin ? 'Chủ Tiệm' : '',
    ].filter(Boolean);
    const ids = [activeUserAccount?.id || '', isAdmin ? 'owner' : '', 'me'].filter(Boolean);
    return { ids, names };
  }, [settings.profile?.displayName, activeUserAccount?.displayName, activeUserAccount?.id, isAdmin]);

  const checkForNewReceivedCakes = useCallback(async () => {
    const local = readSweetGardenLocalState();
    let mergedCakes = local.cakes;

    try {
      const res = await fetch('/api/sweet-garden/state', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { cakes?: FriendshipCakeGift[] };
        if (Array.isArray(data.cakes) && data.cakes.length > 0) {
          mergedCakes = mergeFriendshipCakes(local.cakes, data.cakes);
          if (mergedCakes.length !== local.cakes.length) {
            writeSweetGardenLocalState({ ...local, cakes: mergedCakes });
          }
        }
      }
    } catch {
      // Offline fallback to local state
    }

    const seenSet = new Set(local.seenReceivedCakeIds || []);
    const unreadIncoming = mergedCakes.find(
      (cake) =>
        !cake.openedAt &&
        !seenSet.has(cake.id) &&
        !notifiedIdsRef.current.has(cake.id) &&
        isCakeAddressedToUser(cake, userIdentity.ids, userIdentity.names)
    );

    if (unreadIncoming) {
      notifiedIdsRef.current.add(unreadIncoming.id);
      setIncomingCake(unreadIncoming);
      bakeryAudio.playChime(1046.5);
      pushToast(
        `🎂 ${unreadIncoming.fromName} vừa tặng bạn "${unreadIncoming.cakeName}"! Nhấn vào thông báo để mở hộp bánh ngọt ngào nhé ♡`,
        'sparkle'
      );
    }
  }, [userIdentity, pushToast]);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void checkForNewReceivedCakes();
    }, 1800);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkForNewReceivedCakes();
      }
    }, 28000);
    const onLocalUpdate = () => {
      void checkForNewReceivedCakes();
    };
    window.addEventListener(SWEET_GARDEN_EVENT, onLocalUpdate);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      window.removeEventListener(SWEET_GARDEN_EVENT, onLocalUpdate);
    };
  }, [checkForNewReceivedCakes]);

  const markSeenOnly = (cakeId: string) => {
    const local = readSweetGardenLocalState();
    const nextSeen = Array.from(new Set([...(local.seenReceivedCakeIds || []), cakeId]));
    writeSweetGardenLocalState({ ...local, seenReceivedCakeIds: nextSeen });
    setIncomingCake(null);
    setThankNote('');
  };

  const handleOpenAndThank = async () => {
    if (!incomingCake) return;
    const now = Date.now();
    const noteToSend = thankNote.trim() || 'Cảm ơn chiếc bánh tình bạn siêu ngọt ngào nhé! 💕';
    const local = readSweetGardenLocalState();
    const nextCakes = local.cakes.map((c) =>
      c.id === incomingCake.id
        ? { ...c, openedAt: now, thankedAt: now, thankNote: noteToSend }
        : c
    );
    const nextSeen = Array.from(new Set([...(local.seenReceivedCakeIds || []), incomingCake.id]));
    const nextFriends = local.friends.map((f) =>
      f.id === incomingCake.fromId || f.name === incomingCake.fromName
        ? { ...f, affection: (f.affection || 0) + 1 }
        : f
    );
    writeSweetGardenLocalState({
      ...local,
      cakes: nextCakes,
      friends: nextFriends,
      seenReceivedCakeIds: nextSeen,
    });

    try {
      await fetch(`/api/sweet-garden/cakes/${encodeURIComponent(incomingCake.id)}/open`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thankNote: noteToSend }),
      });
    } catch {
      // Saved locally already
    }

    rewardActivity({
      locationId: 'friendship-cake-receive',
      coins: 90,
      exp: 45,
      toastText: `🍰 Đã mở Bánh Tình Bạn từ ${incomingCake.fromName} & nhận thưởng ngọt ngào!`,
    });
    bakeryAudio.playChime(1318.5);
    triggerSparkleMagicBurst({ intensity: 'grand' });
    setIncomingCake(null);
    setThankNote('');
  };

  if (!incomingCake) return null;

  return (
    <div
      className="fixed bottom-20 right-4 sm:right-6 z-50 w-[min(360px,calc(100vw-2rem))] rounded-3xl border-2 border-pink-300/90 bg-white/95 dark:bg-zinc-900/95 shadow-2xl p-4 sm:p-5 backdrop-blur-md space-y-3"
      role="dialog"
      aria-label="Thông báo nhận Bánh Tình Bạn"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border border-pink-200 shadow-xs"
            style={{ backgroundColor: incomingCake.spongeColor || '#FFE4EC' }}
          >
            {incomingCake.cakeEmoji || '🎂'}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-rose-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Bánh Tình Bạn vừa cập bến!</span>
            </div>
            <h3 className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-text)] truncate">
              {incomingCake.fromAvatar} {incomingCake.fromName} tặng bạn
            </h3>
            <p className="text-xs text-[var(--tbgm-muted)] truncate">{incomingCake.cakeName}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => markSeenOnly(incomingCake.id)}
          aria-label="Đóng thông báo bánh"
          className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] hover:border-rose-300 flex items-center justify-center text-[var(--tbgm-muted)] hover:text-rose-500 shrink-0 cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="rounded-2xl bg-rose-50/85 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-800/50 px-3.5 py-2.5 text-xs sm:text-sm text-[var(--tbgm-text)] leading-relaxed">
        “{incomingCake.message}”
      </div>

      <input
        type="text"
        value={thankNote}
        onChange={(e) => setThankNote(e.target.value)}
        placeholder="Viết lời cảm ơn ngọt ngào (tuỳ chọn)..."
        maxLength={140}
        className="w-full h-10 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-950 text-xs sm:text-sm text-[var(--tbgm-text)] focus:outline-none focus:border-rose-400"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleOpenAndThank()}
          className="flex-1 min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Heart className="w-4 h-4 shrink-0" />
          <span>Nhận Bánh &amp; Cảm Ơn</span>
        </button>
        <button
          type="button"
          onClick={() => {
            markSeenOnly(incomingCake.id);
            setRoute('sweet-garden');
          }}
          className="min-h-[44px] px-3.5 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 text-[var(--tbgm-text)] cursor-pointer transition-colors shrink-0"
        >
          Xem Hộp
        </button>
      </div>
    </div>
  );
};
