import React, { useEffect, useState } from 'react';
import { Award, PenLine, Trophy, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { KonpeitoIcon } from '../../components/KonpeitoIcon';
import {
  getNewlyEarnedLeaderboardScores,
  getOrCreateVisitorId,
  getSavedVisitorName,
  saveVisitorName,
  type LeaderboardCategory,
  type LeaderboardEntry,
} from '../../utils/leaderboard';

interface LeaderboardModalProps {
  onClose: () => void;
}

type LeaderboardStoreState = Record<LeaderboardCategory, LeaderboardEntry[]>;

const LOCAL_CACHE_KEY = 'tbgm_lb_clean_v2_entries';

function readLocalLeaderboardCache(): LeaderboardStoreState {
  try {
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LeaderboardStoreState>;
      return {
        farming: Array.isArray(parsed.farming) ? parsed.farming : [],
        quests: Array.isArray(parsed.quests) ? parsed.quests : [],
        interactions: Array.isArray(parsed.interactions) ? parsed.interactions : [],
        dream: Array.isArray(parsed.dream) ? parsed.dream : [],
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { farming: [], quests: [], interactions: [], dream: [] };
}

function writeLocalLeaderboardCache(store: LeaderboardStoreState): void {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage errors
  }
}

const CATEGORY_META: Record<
  LeaderboardCategory,
  { emoji: string; badge: string; hint: string }
> = {
  farming: {
    emoji: '🍬',
    badge: '🌟 Bậc Thầy Cày Dream & Nông Trại',
    hint: 'Hãy cày Dream, trồng trọt, làm bánh hoặc nấu ăn mới để ghi danh vào Top 50!',
  },
  quests: {
    emoji: '📜',
    badge: '🏆 Nhà Chinh Phục Nhiệm Vụ',
    hint: 'Hãy hoàn thành nhiệm vụ ngày, điểm danh, phá án hoặc trả lời Quiz mới để ghi danh!',
  },
  interactions: {
    emoji: '🎣',
    badge: '🔮 Ngôi Sao Tương Tác Web',
    hint: 'Hãy câu cá, rút bài Tarot, khám phá khu rừng hoặc dọn phòng mới để ghi danh!',
  },
  dream: {
    emoji: '💎',
    badge: '👑 Nhà Sưu Tập Dream Huyền Thoại',
    hint: 'Hãy thu thập thêm Dream (Rank A, Rank S, Rank S+) mới để ghi danh vào Top 50 Thu Thập Dream!',
  },
};

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onClose }) => {
  const { entertainment, isAdmin, pushToast } = useBakery();
  const [activeTab, setActiveTab] = useState<LeaderboardCategory>('farming');
  const [visitorId] = useState<string>(() => getOrCreateVisitorId());
  const [displayName, setDisplayName] = useState<string>(() => getSavedVisitorName(isAdmin));
  const [nameDraft, setNameDraft] = useState<string>('');
  const [store, setStore] = useState<LeaderboardStoreState>(() => readLocalLeaderboardCache());

  const earnedScores = getNewlyEarnedLeaderboardScores(entertainment);
  const currentUserScore = earnedScores[activeTab];

  // Fetch clean real-visitor Top 50 store & submit if user has newly earned score > 0
  useEffect(() => {
    let cancelled = false;

    const syncLeaderboard = async () => {
      try {
        const res = await fetch('/api/leaderboard');
        if (res.ok) {
          const data = (await res.json()) as Partial<LeaderboardStoreState>;
          if (!cancelled) {
            const nextStore: LeaderboardStoreState = {
              farming: Array.isArray(data.farming) ? data.farming : [],
              quests: Array.isArray(data.quests) ? data.quests : [],
              interactions: Array.isArray(data.interactions) ? data.interactions : [],
              dream: Array.isArray(data.dream) ? data.dream : [],
            };
            setStore(nextStore);
            writeLocalLeaderboardCache(nextStore);
          }
        }
      } catch {
        // Offline: rely on local cache (starts empty)
      }

      // Auto-register any category where user has newly farmed points > 0
      const categories: LeaderboardCategory[] = ['farming', 'quests', 'interactions', 'dream'];
      for (const cat of categories) {
        const score = earnedScores[cat];
        if (score <= 0) continue;

        const meta = CATEGORY_META[cat];
        try {
          const postRes = await fetch('/api/leaderboard/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              visitorId,
              name: displayName,
              emoji: meta.emoji,
              badge: meta.badge,
              category: cat,
              score,
            }),
          });
          if (postRes.ok) {
            const updated = (await postRes.json()) as Partial<LeaderboardStoreState>;
            if (!cancelled) {
              const nextStore: LeaderboardStoreState = {
                farming: Array.isArray(updated.farming) ? updated.farming : [],
                quests: Array.isArray(updated.quests) ? updated.quests : [],
                interactions: Array.isArray(updated.interactions) ? updated.interactions : [],
                dream: Array.isArray(updated.dream) ? updated.dream : [],
              };
              setStore(nextStore);
              writeLocalLeaderboardCache(nextStore);
            }
          }
        } catch {
          // Offline fallback: update local Top 50 directly with real user score only
          if (!cancelled) {
            setStore((prev) => {
              const filtered = (prev[cat] || []).filter((item) => item.visitorId !== visitorId);
              filtered.push({
                visitorId,
                rank: 0,
                name: displayName,
                emoji: meta.emoji,
                badge: meta.badge,
                score,
                updatedAt: Date.now(),
              });
              filtered.sort((a, b) => b.score - a.score);
              const nextCat = filtered.slice(0, 50).map((item, idx) => ({
                ...item,
                rank: idx + 1,
              }));
              const nextStore = { ...prev, [cat]: nextCat };
              writeLocalLeaderboardCache(nextStore);
              return nextStore;
            });
          }
        }
      }
    };

    void syncLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [
    visitorId,
    displayName,
    earnedScores.farming,
    earnedScores.quests,
    earnedScores.interactions,
    earnedScores.dream,
  ]);

  const handleSaveNickname = () => {
    const clean = saveVisitorName(nameDraft);
    setDisplayName(clean);
    setNameDraft('');
    pushToast(`Đã cập nhật tên bảng xếp hạng thành "${clean}"! ✨`, 'sparkle');
  };

  // Build ranked list strictly from real qualified entries (max 50 slots, zero NPCs)
  const rawList = store[activeTab] || [];
  const rankedTop50: LeaderboardEntry[] = [...rawList]
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((item, idx) => ({
      ...item,
      rank: idx + 1,
      isUser: item.visitorId === visitorId,
    }));

  const userEntry = rankedTop50.find((item) => item.isUser);
  const userHasAchievedTop =
    currentUserScore > 0 && userEntry !== undefined && userEntry.rank <= 50;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/38 backdrop-blur-xs animate-fade-in">
      <div className="bakery-card w-full max-w-2xl max-h-[85vh] rounded-3xl p-6 flex flex-col shadow-2xl border border-[var(--tbgm-border)] overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--tbgm-border)]">
          <div>
            <h3 className="font-display font-black text-lg tbgm-permanent-black flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Bảng Xếp Hạng Top 50 Tiệm Bánh</span>
            </h3>
            <p className="text-xs text-[var(--tbgm-muted)]">
              Danh sách trống sạch ban đầu — Chỉ ghi danh khi khách truy cập cày mới và lọt Top (tối đa 50 slot).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Separate Tabs (Horizontal Scrollable) */}
        <div className="flex items-center gap-2 py-3 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('farming')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
                activeTab === 'farming'
                  ? 'bakery-btn-primary shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <KonpeitoIcon size="xs" />
              <span>Cày Kẹo & Nông Trại</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('dream')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'dream'
                ? 'bakery-btn-primary shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <KonpeitoIcon size="xs" tier="S+" />
              <span>Thu Thập Dream</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quests')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'quests'
                ? 'bakery-btn-primary shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
            }`}
          >
            <span>📜 Nhiệm Vụ & Thành Tựu</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('interactions')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'interactions'
                ? 'bakery-btn-primary shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800 tbgm-permanent-black hover:bg-rose-50'
            }`}
          >
            <span>🎣 Tương Tác Web & Câu Cá</span>
          </button>
        </div>

        {/* Conditional Display: Only show when real visitor has newly earned score & entered Top 50 */}
        {userHasAchievedTop ? (
          <div className="flex-1 flex flex-col min-h-0 space-y-2.5">
            {/* Optional Nickname Bar */}
            <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-rose-50/75 dark:bg-zinc-800/70 border border-[var(--tbgm-border)] shrink-0">
              <PenLine className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder={`Tên hiện tại: ${displayName}`}
                maxLength={40}
                className="flex-1 min-w-0 h-8 px-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs"
              />
              <button
                type="button"
                onClick={handleSaveNickname}
                disabled={!nameDraft.trim()}
                className="h-8 px-3 rounded-xl text-xs font-bold bakery-btn-primary disabled:opacity-50 cursor-pointer shrink-0"
              >
                Đổi tên
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 py-1">
              {rankedTop50.map((item, idx) => (
                <div
                  key={`${item.visitorId}-${item.rank}`}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                    item.isUser
                      ? 'bg-rose-100/80 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 shadow-xs ring-2 ring-rose-400'
                      : 'bg-white/80 dark:bg-zinc-800/50 border-[var(--tbgm-border)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-900'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-zinc-200 dark:bg-zinc-700 tbgm-permanent-black'
                      }`}
                    >
                      #{item.rank}
                    </div>
                    <span className="text-2xl shrink-0">{item.emoji}</span>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-sm tbgm-permanent-black truncate flex items-center gap-1.5">
                        {item.name}
                        {item.isUser && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white font-black">
                            Bạn (Top #{item.rank})
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-[var(--tbgm-muted)] truncate">{item.badge}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-num font-black text-sm text-[var(--tbgm-primary)]">
                      {item.score.toLocaleString('vi-VN')}
                    </span>
                    <span className="text-[10px] text-[var(--tbgm-muted)] block">
                      {activeTab === 'dream' ? 'Dream thu thập' : 'điểm mới'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center text-rose-500 shadow-xs">
              <Award className="w-8 h-8" />
            </div>
            <h4 className="font-display font-black text-base tbgm-permanent-black">
              Bảng Xếp Hạng Đang Trống (0/50 Slot)
            </h4>
            <p className="text-xs text-[var(--tbgm-muted)] max-w-sm leading-relaxed">
              {CATEGORY_META[activeTab].hint}
            </p>
            <div className="text-[11px] font-mono-num font-bold text-[var(--tbgm-primary)] px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-[var(--tbgm-border)]">
              {activeTab === 'dream'
                ? `Dream thu thập mới của bạn: ${currentUserScore.toLocaleString('vi-VN')} Dream`
                : `Điểm cày mới của bạn ở mục này: ${currentUserScore.toLocaleString('vi-VN')} điểm`}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[var(--tbgm-border)] text-center text-xs text-[var(--tbgm-muted)]">
          Bảng xếp hạng Top 50 chỉ hiển thị người chơi thật sau khi cày mới và đạt top. ♡
        </div>
      </div>
    </div>
  );
};
