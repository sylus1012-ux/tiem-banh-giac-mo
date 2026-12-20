import { useCallback } from 'react';
import { useBakery } from '../../../context/BakeryContext';
import {
  DREAM_TIERS,
  getTotalDreamCount,
  mergeCandyDrops,
  mergeDreamDrops,
  mergeStarDrops,
  rollRandomCandyRewards,
  rollRandomStarRewards,
} from '../../../components/KonpeitoIcon';
import { rollRandomDreamRewards } from '../../../data/entertainmentData';
import { getLevelFromExp } from '../../../utils/levelSystem';
import { bakeryAudio } from '../../../utils/helpers';
import { triggerCandyFireworksConfetti, triggerSealMagicEffect } from '../../../utils/confetti';
import {
  COIN_GRIND_MISSIONS,
  type CoinGrindZoneId,
} from '../../../data/coinGrindData';
import {
  getMissionSnapshot,
  useCoinGrindStore,
} from '../../../services/coinGrindStore';

export interface GrantCoinGrindRewardParams {
  zone: CoinGrindZoneId | 'mission';
  title: string;
  dream: number;
  candy: number;
  star: number;
  exp: number;
  dailyQuestLocationIds?: string[];
  missionIncrements?: Record<string, number>;
  toastText?: string;
  sound?: 'chime' | 'magic' | 'bell' | 'none';
}

export function useCoinGrindRewards() {
  const { entertainment, updateEntertainment, pushToast } = useBakery();
  const { state, updateState } = useCoinGrindStore();

  const totalDream = getTotalDreamCount(entertainment);

  const spendDreamCoins = useCallback(
    (amount: number, reasonText: string): boolean => {
      const clean = Math.max(0, Math.floor(amount));
      if (clean <= 0) return true;
      const availableA = entertainment.dreamBalances?.A ?? entertainment.coins ?? 0;
      const availableF = entertainment.dreamBalances?.F ?? 0;
      const totalAvail = getTotalDreamCount(entertainment);
      if (totalAvail < clean) {
        pushToast(`Cần ${clean.toLocaleString('vi-VN')} Dream để ${reasonText}!`, 'info');
        return false;
      }

      updateEntertainment((prev) => {
        let remaining = clean;
        const nextDrops: Record<string, number> = {};
        const curBalances = {
          ...(prev.dreamBalances || {}),
          A: prev.dreamBalances?.A ?? prev.coins ?? 0,
          S: prev.dreamBalances?.S ?? prev.konpeitoS ?? 0,
          'S+': prev.dreamBalances?.['S+'] ?? prev.konpeitoSPlus ?? 0,
        } as Record<string, number>;

        for (const tier of DREAM_TIERS) {
          if (remaining <= 0) break;
          const bal = Math.max(0, Math.floor(curBalances[tier] || 0));
          if (bal <= 0) continue;
          const take = Math.min(bal, remaining);
          nextDrops[tier] = -take;
          remaining -= take;
        }
        // Fallback if A was lower than availableF check due to race
        if (remaining > 0 && availableA + availableF >= 0) {
          nextDrops.A = (nextDrops.A || 0) - remaining;
        }

        const nextDreamBalances = mergeDreamDrops(
          prev.dreamBalances,
          prev.coins,
          prev.konpeitoS,
          prev.konpeitoSPlus,
          nextDrops
        );
        return {
          ...prev,
          coins: nextDreamBalances.A,
          konpeitoS: nextDreamBalances.S,
          konpeitoSPlus: nextDreamBalances['S+'],
          dreamBalances: nextDreamBalances,
        };
      });

      return true;
    },
    [entertainment, updateEntertainment, pushToast]
  );

  const grantReward = useCallback(
    (params: GrantCoinGrindRewardParams) => {
      const dreamAmt = Math.max(0, Math.floor(params.dream));
      const candyAmt = Math.max(0, Math.floor(params.candy));
      const starAmt = Math.max(0, Math.floor(params.star));
      const expAmt = Math.max(0, Math.floor(params.exp));

      const dreamRoll = dreamAmt > 0 ? rollRandomDreamRewards(dreamAmt) : null;
      const candyRoll = candyAmt > 0 ? rollRandomCandyRewards(candyAmt) : null;
      const starRoll = starAmt > 0 ? rollRandomStarRewards(starAmt) : null;

      let newlyCompletedQuestTitle: string | null = null;
      updateEntertainment((prev) => {
        const nextDream = dreamRoll
          ? mergeDreamDrops(
              prev.dreamBalances,
              prev.coins,
              prev.konpeitoS,
              prev.konpeitoSPlus,
              dreamRoll.drops
            )
          : mergeDreamDrops(prev.dreamBalances, prev.coins, prev.konpeitoS, prev.konpeitoSPlus, {});
        const nextCandy = candyRoll
          ? mergeCandyDrops(prev.candyBalances, prev.secondaryHeartCoins, candyRoll.drops)
          : mergeCandyDrops(prev.candyBalances, prev.secondaryHeartCoins, {});
        const nextStar = starRoll
          ? mergeStarDrops(prev.starBalances, starRoll.drops)
          : mergeStarDrops(prev.starBalances, {});

        const nextExp = prev.exp + expAmt;
        const questLocSet = new Set(params.dailyQuestLocationIds || []);
        const nextQuests =
          questLocSet.size > 0
            ? prev.dailyQuests.map((q) => {
                if (!questLocSet.has(q.locationId)) return q;
                const nextProgress = Math.min(q.target, q.progress + 1);
                if (!q.claimed && q.progress < q.target && nextProgress >= q.target && !newlyCompletedQuestTitle) {
                  newlyCompletedQuestTitle = q.title;
                }
                return { ...q, progress: nextProgress, isNew: false };
              })
            : prev.dailyQuests;

        const nextStats = { ...prev.activityStats };
        if (params.zone !== 'mission') {
          const statKey =
            params.zone === 'farm'
              ? 'trang-trai'
              : params.zone === 'fishing'
                ? 'ho-cau-ca'
                : params.zone === 'candy'
                  ? 'tiem-keo-ngot'
                  : 'song-bac';
          nextStats[statKey] = (nextStats[statKey] || 0) + 1;
        }

        return {
          ...prev,
          coins: nextDream.A,
          konpeitoS: nextDream.S,
          konpeitoSPlus: nextDream['S+'],
          dreamBalances: nextDream,
          secondaryHeartCoins: nextCandy.F,
          candyBalances: nextCandy,
          starBalances: nextStar,
          exp: nextExp,
          level: getLevelFromExp(nextExp),
          dailyQuests: nextQuests,
          activityStats: nextStats,
        };
      });

      updateState((prev) => {
        const nextCounts = { ...prev.missionCounts };
        if (params.missionIncrements) {
          for (const [mId, inc] of Object.entries(params.missionIncrements)) {
            if (inc > 0) {
              nextCounts[mId] = (nextCounts[mId] || 0) + inc;
            }
          }
        }
        const nextVisited =
          params.zone !== 'mission' && !prev.dailyVisitedZones.includes(params.zone)
            ? [...prev.dailyVisitedZones, params.zone]
            : prev.dailyVisitedZones;

        const logEntry = {
          id: `cgl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          zone: params.zone,
          title: params.title,
          dream: dreamAmt,
          candy: candyAmt,
          star: starAmt,
          exp: expAmt,
          createdAt: Date.now(),
        };

        return {
          ...prev,
          missionCounts: nextCounts,
          dailyVisitedZones: nextVisited,
          lifetimeEarned: {
            dream: prev.lifetimeEarned.dream + dreamAmt,
            candy: prev.lifetimeEarned.candy + candyAmt,
            star: prev.lifetimeEarned.star + starAmt,
            exp: prev.lifetimeEarned.exp + expAmt,
          },
          recentRewardLog: [logEntry, ...prev.recentRewardLog].slice(0, 15),
        };
      });

      if (newlyCompletedQuestTitle) {
        triggerSealMagicEffect(newlyCompletedQuestTitle);
        triggerCandyFireworksConfetti({ variant: 'mission' });
        bakeryAudio.playBakeryBell('mission');
      } else if (params.sound === 'bell') {
        bakeryAudio.playBakeryBell('mission');
      } else if (params.sound === 'magic') {
        bakeryAudio.playSparkleMagicChime();
      } else if (params.sound !== 'none') {
        bakeryAudio.playChime();
      }

      if (params.toastText) {
        pushToast(params.toastText, 'sparkle');
      }
    },
    [updateEntertainment, updateState, pushToast]
  );

  const claimCoinMission = useCallback(
    (missionId: string): boolean => {
      const def = COIN_GRIND_MISSIONS.find((m) => m.id === missionId);
      if (!def) return false;
      const snap = getMissionSnapshot(state, def);
      if (!snap.canClaim) return false;

      // Mark claimed & reset per-tier counter for repeatable missions
      updateState((prev) => {
        const nextClaimed = {
          ...prev.missionClaimedCounts,
          [missionId]: (prev.missionClaimedCounts[missionId] || 0) + 1,
        };
        const nextCounts = { ...prev.missionCounts };
        if (def.targetStep > 0) {
          nextCounts[missionId] = Math.max(0, (nextCounts[missionId] || 0) - snap.target);
        }
        return {
          ...prev,
          missionClaimedCounts: nextClaimed,
          missionCounts: nextCounts,
        };
      });

      grantReward({
        zone: 'mission',
        title: `Hoàn thành nhiệm vụ: ${def.title} (Bậc ${snap.tier})`,
        dream: snap.dreamReward,
        candy: snap.candyReward,
        star: snap.starReward,
        exp: snap.expReward,
        sound: 'bell',
        toastText: `Nhận thưởng ${def.title}: +${snap.dreamReward} Dream, +${snap.candyReward} Candy, +${snap.starReward} Star & +${snap.expReward} EXP!`,
      });
      triggerCandyFireworksConfetti({
        variant: 'mission',
        extraEmojis: ['🪙', '🍬', '🍭', '✨', '🌟'],
      });

      return true;
    },
    [state, updateState, grantReward]
  );

  return {
    state,
    updateState,
    totalDream,
    spendDreamCoins,
    grantReward,
    claimCoinMission,
  };
}
