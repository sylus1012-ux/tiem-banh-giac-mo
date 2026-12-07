import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Heart,
  Lightbulb,
  Mail,
  MessageSquareHeart,
  Pin,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { useToastActions } from '../context/ToastContext';
import {
  LOCAL_MODULES_SYNCED_EVENT,
  notifyLocalModuleMutated,
} from '../utils/appSync';

export const SWEET_MAILBOX_STORAGE_KEY = 'tbgm_sweet_mailbox_v1';
export const SWEET_MAILBOX_UPDATED_EVENT = 'tbgm:sweet-mailbox-updated';

export type SweetIdeaCategory =
  | 'pokemon-world'
  | 'minigame-hub'
  | 'new-character'
  | 'ui-visual'
  | 'bakery-feature';

export type SweetIdeaPriority = 'high' | 'medium' | 'gentle';
export type SweetIdeaStatus = 'pending' | 'in-progress' | 'completed';

export interface SweetMailboxIdeaItem {
  id: string;
  senderName: string;
  category: SweetIdeaCategory;
  priority: SweetIdeaPriority;
  stamp: string;
  title: string;
  content: string;
  likes: number;
  pinned?: boolean;
  status: SweetIdeaStatus;
  ownerReply?: string;
  createdAt: string;
  updatedAt: string;
}

export type SweetCharFeedbackType =
  | 'appreciation'
  | 'personality-lore'
  | 'plot-scenario'
  | 'prompt-fix'
  | 'outfit-visual';

export type SweetCharFeedbackStatus = 'received' | 'tuning' | 'updated';

export interface SweetMailboxCharFeedbackItem {
  id: string;
  characterId: string;
  characterName: string;
  characterAvatar?: string;
  senderName: string;
  feedbackType: SweetCharFeedbackType;
  rating: number;
  stamp: string;
  content: string;
  likes: number;
  pinned?: boolean;
  status: SweetCharFeedbackStatus;
  ownerReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SweetMailboxState {
  ideas: SweetMailboxIdeaItem[];
  charFeedbacks: SweetMailboxCharFeedbackItem[];
  updatedAt: string;
}

export const IDEA_CATEGORY_META: Record<
  SweetIdeaCategory,
  { label: string; emoji: string; badgeClass: string }
> = {
  'pokemon-world': {
    label: 'Mở Rộng Pokemon World',
    emoji: '⚡',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  'minigame-hub': {
    label: 'Minigame & Góc Giải Trí',
    emoji: '🎮',
    badgeClass: 'bg-pink-100 text-pink-900 border-pink-300',
  },
  'new-character': {
    label: 'Nhân Vật & Cốt Truyện Mới',
    emoji: '🧁',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  'ui-visual': {
    label: 'Giao Diện & Hiệu Ứng 2D',
    emoji: '🌸',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  'bakery-feature': {
    label: 'Tính Năng Tiệm Bánh Khác',
    emoji: '🍰',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
};

export const IDEA_PRIORITY_META: Record<
  SweetIdeaPriority,
  { label: string; emoji: string; badgeClass: string }
> = {
  high: {
    label: 'Siêu tâm đắc',
    emoji: '💖',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  medium: {
    label: 'Rất mong chờ',
    emoji: '✨',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  gentle: {
    label: 'Gợi ý nhẹ nhàng',
    emoji: '🍬',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
};

export const IDEA_STATUS_META: Record<
  SweetIdeaStatus,
  { label: string; emoji: string; badgeClass: string }
> = {
  pending: {
    label: 'Mới nhận',
    emoji: '📬',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  'in-progress': {
    label: 'Đang làm',
    emoji: '🧁',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  completed: {
    label: 'Đã hoàn thành',
    emoji: '✅',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
};

export const CHAR_FEEDBACK_TYPE_META: Record<
  SweetCharFeedbackType,
  { label: string; emoji: string; badgeClass: string }
> = {
  appreciation: {
    label: 'Cảm nhận & Yêu thích',
    emoji: '💖',
    badgeClass: 'bg-pink-100 text-pink-900 border-pink-300',
  },
  'personality-lore': {
    label: 'Góp ý tính cách / Lore / Lời chào',
    emoji: '✍️',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  'plot-scenario': {
    label: 'Đề xuất kịch bản / Plot twist',
    emoji: '🎭',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  'prompt-fix': {
    label: 'Báo lỗi hội thoại / Prompt',
    emoji: '🔧',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  'outfit-visual': {
    label: 'Gợi ý trang phục / Ngoại hình',
    emoji: '👗',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
};

export const CHAR_FEEDBACK_STATUS_META: Record<
  SweetCharFeedbackStatus,
  { label: string; emoji: string; badgeClass: string }
> = {
  received: {
    label: 'Đã nhận thư',
    emoji: '📬',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  tuning: {
    label: 'Đang tinh chỉnh Char',
    emoji: '🛠️',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  updated: {
    label: 'Đã cập nhật cho Char',
    emoji: '✅',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
};

const MAIL_STAMPS = ['💌', '⚡', '🧁', '🌸', '🎠', '💎', '🎣', '🍓', '🦄', '🪄', '👑', '🎀'];

const REMOVED_STARTER_IDS = new Set([
  'idea-starter-pokemon-bakery',
  'idea-starter-minigame-fishing',
  'feedback-starter-welcome',
]);

const DEFAULT_SWEET_MAILBOX_STATE: SweetMailboxState = {
  ideas: [],
  charFeedbacks: [],
  updatedAt: '2026-12-07T04:00:00.000Z',
};

export function loadSweetMailboxState(): SweetMailboxState {
  if (typeof window === 'undefined') return DEFAULT_SWEET_MAILBOX_STATE;
  try {
    const raw = window.localStorage.getItem(SWEET_MAILBOX_STORAGE_KEY);
    if (!raw) return DEFAULT_SWEET_MAILBOX_STATE;
    const parsed = JSON.parse(raw) as Partial<SweetMailboxState> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SWEET_MAILBOX_STATE;
    const ideas = Array.isArray(parsed.ideas)
      ? parsed.ideas.filter((item) => item && !REMOVED_STARTER_IDS.has(item.id))
      : [];
    const charFeedbacks = Array.isArray(parsed.charFeedbacks)
      ? parsed.charFeedbacks.filter((item) => item && !REMOVED_STARTER_IDS.has(item.id))
      : [];
    return {
      ideas,
      charFeedbacks,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return DEFAULT_SWEET_MAILBOX_STATE;
  }
}

export function saveSweetMailboxState(next: SweetMailboxState): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: SweetMailboxState = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SWEET_MAILBOX_STORAGE_KEY, JSON.stringify(payload));
    notifyLocalModuleMutated(SWEET_MAILBOX_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SWEET_MAILBOX_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

interface SweetMailboxSectionProps {
  initialTab?: 'ideas' | 'char-feedback';
  fullPage?: boolean;
}

export const SweetMailboxSection: React.FC<SweetMailboxSectionProps> = ({
  initialTab = 'ideas',
}) => {
  const {
    characters,
    isAdmin,
    openCharacterDetail,
    rewardActivity,
  } = useBakery();
  const { pushToast: showToast } = useToastActions();

  const defaultSenderName = useMemo(() => {
    if (isAdmin) return 'Chủ Tiệm Bánh';
    return '';
  }, [isAdmin]);

  const [activeTab, setActiveTab] = useState<'ideas' | 'char-feedback'>(initialTab);
  const [mailbox, setMailbox] = useState<SweetMailboxState>(() => loadSweetMailboxState());
  const [searchQuery, setSearchQuery] = useState('');
  const [showComposeForm, setShowComposeForm] = useState(true);

  // Idea form state
  const [ideaSender, setIdeaSender] = useState(defaultSenderName);
  const [ideaCategory, setIdeaCategory] = useState<SweetIdeaCategory>('pokemon-world');
  const [ideaPriority, setIdeaPriority] = useState<SweetIdeaPriority>('high');
  const [ideaStamp, setIdeaStamp] = useState('💌');
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaContent, setIdeaContent] = useState('');
  const [ideaFilterCategory, setIdeaFilterCategory] = useState<'all' | SweetIdeaCategory>('all');
  const [ideaFilterStatus, setIdeaFilterStatus] = useState<'all' | SweetIdeaStatus>('all');

  // Char Feedback form state
  const [fbSender, setFbSender] = useState(defaultSenderName);
  const [fbCharId, setFbCharId] = useState<string>('__all__');
  const [fbType, setFbType] = useState<SweetCharFeedbackType>('appreciation');
  const [fbRating, setFbRating] = useState<number>(5);
  const [fbStamp, setFbStamp] = useState('🧁');
  const [fbContent, setFbContent] = useState('');
  const [fbFilterCharId, setFbFilterCharId] = useState<string>('all');
  const [fbFilterType, setFbFilterType] = useState<'all' | SweetCharFeedbackType>('all');

  // Owner reply inline editor state
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (defaultSenderName) {
      setIdeaSender((prev: string) => prev || defaultSenderName);
      setFbSender((prev: string) => prev || defaultSenderName);
    }
  }, [defaultSenderName]);

  useEffect(() => {
    const syncFromStorage = () => {
      setMailbox(loadSweetMailboxState());
    };
    window.addEventListener(SWEET_MAILBOX_UPDATED_EVENT, syncFromStorage);
    window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, syncFromStorage);
    return () => {
      window.removeEventListener(SWEET_MAILBOX_UPDATED_EVENT, syncFromStorage);
      window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, syncFromStorage);
    };
  }, []);

  const updateMailbox = (updater: (prev: SweetMailboxState) => SweetMailboxState) => {
    setMailbox((prev) => {
      const next = updater(prev);
      saveSweetMailboxState(next);
      return next;
    });
  };

  const handleSubmitIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = ideaTitle.trim();
    const trimmedContent = ideaContent.trim();
    if (!trimmedTitle || !trimmedContent) {
      showToast('Bạn hãy nhập tiêu đề và nội dung Idea trước khi gửi thư nhé!', 'error');
      return;
    }
    const nowIso = new Date().toISOString();
    const newItem: SweetMailboxIdeaItem = {
      id: `idea-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      senderName: ideaSender.trim() || (isAdmin ? 'Chủ Tiệm Bánh' : 'Khách Tiệm Bánh'),
      category: ideaCategory,
      priority: ideaPriority,
      stamp: ideaStamp,
      title: trimmedTitle,
      content: trimmedContent,
      likes: 1,
      pinned: isAdmin,
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    updateMailbox((prev) => ({
      ...prev,
      ideas: [newItem, ...prev.ideas],
      updatedAt: nowIso,
    }));

    setIdeaTitle('');
    setIdeaContent('');
    rewardActivity({
      locationId: 'sweet-mailbox-idea',
      coins: 450,
      exp: 360,
      toastText: '💌 Đã gửi thư Đóng Góp Idea vào Hòm Thư Kẹo Ngọt (+450 Xu & +360 EXP)!',
    });
  };

  const handleSubmitCharFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = fbContent.trim();
    if (!trimmedContent) {
      showToast('Bạn hãy viết lời nhắn hoặc góp ý cho nhân vật trước khi gửi nhé!', 'error');
      return;
    }
    const matchedChar =
      fbCharId === '__all__' ? null : characters.find((c) => c.id === fbCharId) || null;
    const nowIso = new Date().toISOString();
    const newFeedback: SweetMailboxCharFeedbackItem = {
      id: `charfb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      characterId: matchedChar ? matchedChar.id : '__all__',
      characterName: matchedChar ? matchedChar.name : 'Toàn Bộ Kệ Bánh Nhân Vật',
      characterAvatar: matchedChar?.avatar,
      senderName: fbSender.trim() || (isAdmin ? 'Chủ Tiệm Bánh' : 'Khách Tiệm Bánh'),
      feedbackType: fbType,
      rating: Math.min(5, Math.max(1, fbRating)),
      stamp: fbStamp,
      content: trimmedContent,
      likes: 1,
      pinned: false,
      status: 'received',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    updateMailbox((prev) => ({
      ...prev,
      charFeedbacks: [newFeedback, ...prev.charFeedbacks],
      updatedAt: nowIso,
    }));

    setFbContent('');
    rewardActivity({
      locationId: 'sweet-mailbox-feedback',
      coins: 450,
      exp: 360,
      toastText: `🧁 Đã gửi Feedback cho "${newFeedback.characterName}" (+450 Xu & +360 EXP)!`,
    });
  };

  const handleLikeIdea = (id: string) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      ideas: prev.ideas.map((item) =>
        item.id === id
          ? { ...item, likes: (item.likes || 0) + 1, updatedAt: nowIso }
          : item
      ),
      updatedAt: nowIso,
    }));
  };

  const handleTogglePinIdea = (id: string) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      ideas: prev.ideas.map((item) =>
        item.id === id
          ? { ...item, pinned: !item.pinned, updatedAt: nowIso }
          : item
      ),
      updatedAt: nowIso,
    }));
  };

  const handleChangeIdeaStatus = (id: string, status: SweetIdeaStatus) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      ideas: prev.ideas.map((item) =>
        item.id === id ? { ...item, status, updatedAt: nowIso } : item
      ),
      updatedAt: nowIso,
    }));
  };

  const handleDeleteIdea = (id: string) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      ideas: prev.ideas.filter((item) => item.id !== id),
      updatedAt: nowIso,
    }));
    showToast('Đã xóa thư đóng góp Idea.', 'info');
  };

  const handleLikeCharFeedback = (id: string) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      charFeedbacks: prev.charFeedbacks.map((item) =>
        item.id === id
          ? { ...item, likes: (item.likes || 0) + 1, updatedAt: nowIso }
          : item
      ),
      updatedAt: nowIso,
    }));
  };

  const handleTogglePinCharFeedback = (id: string) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      charFeedbacks: prev.charFeedbacks.map((item) =>
        item.id === id
          ? { ...item, pinned: !item.pinned, updatedAt: nowIso }
          : item
      ),
      updatedAt: nowIso,
    }));
  };

  const handleChangeCharFeedbackStatus = (
    id: string,
    status: SweetCharFeedbackStatus
  ) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      charFeedbacks: prev.charFeedbacks.map((item) =>
        item.id === id ? { ...item, status, updatedAt: nowIso } : item
      ),
      updatedAt: nowIso,
    }));
  };

  const handleDeleteCharFeedback = (id: string) => {
    const nowIso = new Date().toISOString();
    updateMailbox((prev) => ({
      ...prev,
      charFeedbacks: prev.charFeedbacks.filter((item) => item.id !== id),
      updatedAt: nowIso,
    }));
    showToast('Đã xóa thư Feedback Char.', 'info');
  };

  const handleSaveOwnerReply = (targetKind: 'idea' | 'feedback', id: string) => {
    const nowIso = new Date().toISOString();
    const cleaned = replyDraft.trim();
    if (targetKind === 'idea') {
      updateMailbox((prev) => ({
        ...prev,
        ideas: prev.ideas.map((item) =>
          item.id === id
            ? { ...item, ownerReply: cleaned || undefined, updatedAt: nowIso }
            : item
        ),
        updatedAt: nowIso,
      }));
    } else {
      updateMailbox((prev) => ({
        ...prev,
        charFeedbacks: prev.charFeedbacks.map((item) =>
          item.id === id
            ? { ...item, ownerReply: cleaned || undefined, updatedAt: nowIso }
            : item
        ),
        updatedAt: nowIso,
      }));
    }
    setReplyingId(null);
    setReplyDraft('');
    showToast('👑 Đã lưu phản hồi của Chủ Tiệm!', 'success');
  };

  const handleCopyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
      showToast(`Đã sao chép ${label}!`, 'success');
    } catch {
      showToast('Không thể sao chép tự động, bạn hãy bôi đen văn bản nhé.', 'error');
    }
  };

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...mailbox.ideas]
      .filter((item) => {
        if (ideaFilterCategory !== 'all' && item.category !== ideaFilterCategory) {
          return false;
        }
        if (ideaFilterStatus !== 'all' && item.status !== ideaFilterStatus) {
          return false;
        }
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          item.senderName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) {
          return a.pinned ? -1 : 1;
        }
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
  }, [mailbox.ideas, ideaFilterCategory, ideaFilterStatus, searchQuery]);

  const filteredCharFeedbacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...mailbox.charFeedbacks]
      .filter((item) => {
        if (fbFilterCharId !== 'all' && item.characterId !== fbFilterCharId) {
          return false;
        }
        if (fbFilterType !== 'all' && item.feedbackType !== fbFilterType) {
          return false;
        }
        if (!q) return true;
        return (
          item.characterName.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          item.senderName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) {
          return a.pinned ? -1 : 1;
        }
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
  }, [mailbox.charFeedbacks, fbFilterCharId, fbFilterType, searchQuery]);

  const handleCopyAllIdeas = () => {
    if (filteredIdeas.length === 0) {
      showToast('Chưa có Idea nào trong danh sách lọc hiện tại.', 'info');
      return;
    }
    const text = filteredIdeas
      .map(
        (item, idx) =>
          `${idx + 1}. [${IDEA_CATEGORY_META[item.category]?.label || item.category}] ${item.stamp} ${item.title}\n   - Người gửi: ${item.senderName}\n   - Nội dung: ${item.content}${
            item.ownerReply ? `\n   - Phản hồi Chủ Tiệm: ${item.ownerReply}` : ''
          }`
      )
      .join('\n\n');
    void handleCopyText('all-ideas', text, `danh sách ${filteredIdeas.length} Idea`);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Page Title & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2.5">
            <Mail className="w-6 h-6 text-[var(--tbgm-primary)]" />
            <span>Hòm Thư Kẹo Ngọt</span>
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Chọn tab <strong>Đóng Góp Idea</strong> hoặc <strong>Feedback Char</strong> bên dưới để gửi và xem thư.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposeForm((prev) => !prev)}
          className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showComposeForm ? 'Thu gọn khung viết thư' : 'Viết thư mới'}</span>
        </button>
      </div>

      {/* 2 Inner Tabs: Đóng Góp Idea | Feedback Char */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('ideas')}
          className={`rounded-2xl p-3.5 sm:p-4 text-left border-2 transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
            activeTab === 'ideas'
              ? 'border-[var(--tbgm-primary)] bg-[var(--tbgm-primary)] text-white shadow-sm'
              : 'bakery-card border-[var(--tbgm-border)] hover:border-pink-400'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl sm:text-2xl shrink-0">💡</span>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base truncate">
                Đóng Góp Idea
              </div>
              <div
                className={`text-xs truncate ${
                  activeTab === 'ideas' ? 'text-white/90' : 'text-[var(--tbgm-muted)]'
                }`}
              >
                {mailbox.ideas.length} bức thư
              </div>
            </div>
          </div>
          <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('char-feedback')}
          className={`rounded-2xl p-3.5 sm:p-4 text-left border-2 transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
            activeTab === 'char-feedback'
              ? 'border-[var(--tbgm-primary)] bg-[var(--tbgm-primary)] text-white shadow-sm'
              : 'bakery-card border-[var(--tbgm-border)] hover:border-pink-400'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl sm:text-2xl shrink-0">🧁</span>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base truncate">
                Feedback Char
              </div>
              <div
                className={`text-xs truncate ${
                  activeTab === 'char-feedback' ? 'text-white/90' : 'text-[var(--tbgm-muted)]'
                }`}
              >
                {mailbox.charFeedbacks.length} bức thư
              </div>
            </div>
          </div>
          <MessageSquareHeart className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
        </button>
      </div>

      {/* TAB 1: ĐÓNG GÓP IDEA */}
      {activeTab === 'ideas' && (
        <div className="space-y-5">
          {showComposeForm && (
            <form
              onSubmit={handleSubmitIdea}
              className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{ideaStamp}</span>
                  <h3 className="font-display font-bold text-base sm:text-lg">
                    Viết Thư Đóng Góp Idea
                  </h3>
                </div>
                <span className="text-xs font-bold text-[var(--tbgm-muted)]">
                  ✨ Nhận +450 Xu & +360 EXP mỗi thư
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Tên người gửi thư
                  </label>
                  <input
                    type="text"
                    value={ideaSender}
                    onChange={(e) => setIdeaSender(e.target.value)}
                    placeholder="VD: Chủ Tiệm Bánh / Khách Quen..."
                    className="w-full h-10 px-3.5 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Chủ đề Idea
                  </label>
                  <select
                    value={ideaCategory}
                    onChange={(e) => setIdeaCategory(e.target.value as SweetIdeaCategory)}
                    className="w-full h-10 px-3 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  >
                    {(Object.keys(IDEA_CATEGORY_META) as SweetIdeaCategory[]).map((key) => (
                      <option key={key} value={key}>
                        {IDEA_CATEGORY_META[key].emoji} {IDEA_CATEGORY_META[key].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Mức độ mong chờ
                  </label>
                  <select
                    value={ideaPriority}
                    onChange={(e) => setIdeaPriority(e.target.value as SweetIdeaPriority)}
                    className="w-full h-10 px-3 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  >
                    {(Object.keys(IDEA_PRIORITY_META) as SweetIdeaPriority[]).map((key) => (
                      <option key={key} value={key}>
                        {IDEA_PRIORITY_META[key].emoji} {IDEA_PRIORITY_META[key].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stamp Picker & Title */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-5">
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Chọn tem thư
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MAIL_STAMPS.map((stamp) => (
                      <button
                        key={stamp}
                        type="button"
                        onClick={() => setIdeaStamp(stamp)}
                        className={`w-8 h-8 rounded-lg text-base flex items-center justify-center border transition-all cursor-pointer ${
                          ideaStamp === stamp
                            ? 'border-[var(--tbgm-primary)] bg-pink-500/20 scale-110 shadow-xs'
                            : 'border-[var(--tbgm-border)] bg-white/60 dark:bg-black/20'
                        }`}
                      >
                        {stamp}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Tiêu đề Idea *
                  </label>
                  <input
                    type="text"
                    value={ideaTitle}
                    onChange={(e) => setIdeaTitle(e.target.value)}
                    placeholder="VD: Thêm Đấu Trường Ruy Băng Tiến Hóa Mega & Gacha Thẻ Bài Pokémon..."
                    className="w-full h-10 px-3.5 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                  Nội dung chi tiết Idea *
                </label>
                <textarea
                  rows={3}
                  value={ideaContent}
                  onChange={(e) => setIdeaContent(e.target.value)}
                  placeholder="Mô tả chi tiết ý tưởng bạn muốn thêm vào tiệm bánh, lối chơi, phần thưởng hoặc hiệu ứng mong muốn..."
                  className="w-full p-3.5 rounded-2xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)] resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopyAllIdeas}
                  className="h-10 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/20 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Sao chép list Idea ({filteredIdeas.length})
                </button>

                <button
                  type="submit"
                  className="h-10 px-6 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Gửi Thư Idea
                </button>
              </div>
            </form>
          )}

          {/* Filter & Search Bar for Ideas */}
          <div className="bakery-card rounded-2xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIdeaFilterCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  ideaFilterCategory === 'all'
                    ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                    : 'bg-white/60 dark:bg-black/20 text-[var(--tbgm-muted)]'
                }`}
              >
                Tất cả ({mailbox.ideas.length})
              </button>
              {(Object.keys(IDEA_CATEGORY_META) as SweetIdeaCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIdeaFilterCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    ideaFilterCategory === cat
                      ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                      : 'bg-white/60 dark:bg-black/20 text-[var(--tbgm-muted)]'
                  }`}
                >
                  {IDEA_CATEGORY_META[cat].emoji} {IDEA_CATEGORY_META[cat].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={ideaFilterStatus}
                onChange={(e) =>
                  setIdeaFilterStatus(e.target.value as 'all' | SweetIdeaStatus)
                }
                className="h-9 px-3 rounded-xl text-xs font-bold bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
              >
                <option value="all">Mọi trạng thái</option>
                <option value="pending">📬 Mới nhận</option>
                <option value="in-progress">🧁 Đang làm</option>
                <option value="completed">✅ Đã hoàn thành</option>
              </select>

              <div className="relative flex-1 sm:w-52">
                <Search className="w-3.5 h-3.5 text-[var(--tbgm-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm Idea..."
                  className="w-full h-9 pl-8 pr-3 rounded-xl text-xs bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Idea Cards Grid */}
          {filteredIdeas.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center space-y-2">
              <div className="text-4xl">💌</div>
              <p className="font-display font-bold text-base">
                Chưa có bức thư đóng góp Idea nào
              </p>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Bạn hãy viết bức thư Idea đầu tiên ở khung phía trên nhé!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredIdeas.map((item) => {
                const catMeta =
                  IDEA_CATEGORY_META[item.category] || IDEA_CATEGORY_META['bakery-feature'];
                const prioMeta =
                  IDEA_PRIORITY_META[item.priority] || IDEA_PRIORITY_META.medium;
                const statusMeta =
                  IDEA_STATUS_META[item.status] || IDEA_STATUS_META.pending;

                return (
                  <div
                    key={item.id}
                    className={`bakery-card rounded-3xl p-5 flex flex-col justify-between gap-3.5 ${
                      item.pinned ? 'ring-2 ring-[var(--tbgm-primary)]' : ''
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.pinned && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[var(--tbgm-primary)] text-white inline-flex items-center gap-1">
                              <Pin className="w-3 h-3" /> Ghim
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${catMeta.badgeClass}`}
                          >
                            {catMeta.emoji} {catMeta.label}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${prioMeta.badgeClass}`}
                          >
                            {prioMeta.emoji} {prioMeta.label}
                          </span>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.emoji} {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="text-2xl shrink-0 select-none">{item.stamp || '💌'}</span>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-display font-extrabold text-base leading-snug">
                            {item.title}
                          </h4>
                          <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                            Người gửi: <strong>{item.senderName}</strong> ·{' '}
                            {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm whitespace-pre-line leading-relaxed bg-white/60 dark:bg-black/20 p-3.5 rounded-2xl border border-[var(--tbgm-border)]">
                        {item.content}
                      </p>

                      {item.ownerReply && (
                        <div className="rounded-2xl bg-amber-50/90 text-amber-950 border border-amber-300 p-3 text-xs space-y-1">
                          <div className="font-bold flex items-center gap-1.5">
                            <span>👑 Phản hồi của Chủ Tiệm:</span>
                          </div>
                          <p className="whitespace-pre-line">{item.ownerReply}</p>
                        </div>
                      )}

                      {replyingId === item.id && (
                        <div className="space-y-2 pt-1">
                          <textarea
                            rows={2}
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Nhập phản hồi của Chủ Tiệm cho Idea này..."
                            className="w-full p-2.5 rounded-xl text-xs bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(null);
                                setReplyDraft('');
                              }}
                              className="px-3 py-1 rounded-lg text-xs font-semibold bg-black/5 dark:bg-white/10 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveOwnerReply('idea', item.id)}
                              className="px-3 py-1 rounded-lg text-xs font-bold bakery-btn-primary cursor-pointer"
                            >
                              Lưu phản hồi
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Footer Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLikeIdea(item.id)}
                          className="h-8 px-3 rounded-xl text-xs font-bold bg-rose-100 text-rose-700 border border-rose-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                          <span>{item.likes || 0}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyText(
                              item.id,
                              `[${catMeta.label}] ${item.title}\n${item.content}`,
                              'nội dung Idea'
                            )
                          }
                          className="h-8 px-2.5 rounded-xl text-xs font-semibold bg-white/70 dark:bg-black/20 border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>Copy</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isAdmin && (
                          <>
                            <select
                              value={item.status}
                              onChange={(e) =>
                                handleChangeIdeaStatus(
                                  item.id,
                                  e.target.value as SweetIdeaStatus
                                )
                              }
                              className="h-8 px-2 rounded-xl text-[11px] font-bold bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
                            >
                              <option value="pending">📬 Mới nhận</option>
                              <option value="in-progress">🧁 Đang làm</option>
                              <option value="completed">✅ Đã hoàn thành</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleTogglePinIdea(item.id)}
                              title="Ghim thư này lên đầu"
                              className={`h-8 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                                item.pinned
                                  ? 'bg-[var(--tbgm-primary)] text-white border-[var(--tbgm-primary)]'
                                  : 'bg-white/70 dark:bg-black/20 border-[var(--tbgm-border)]'
                              }`}
                            >
                              📌
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(item.id);
                                setReplyDraft(item.ownerReply || '');
                              }}
                              className="h-8 px-2.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 cursor-pointer"
                            >
                              👑 Phản hồi
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteIdea(item.id)}
                          title="Xóa thư này"
                          className="h-8 px-2.5 rounded-xl text-xs text-rose-600 hover:bg-rose-100 inline-flex items-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FEEDBACK CHAR */}
      {activeTab === 'char-feedback' && (
        <div className="space-y-5">
          {showComposeForm && (
            <form
              onSubmit={handleSubmitCharFeedback}
              className="bakery-card rounded-3xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{fbStamp}</span>
                  <h3 className="font-display font-bold text-base sm:text-lg">
                    Viết Thư Feedback Char
                  </h3>
                </div>
                <span className="text-xs font-bold text-[var(--tbgm-muted)]">
                  🧁 Nhận +450 Xu & +360 EXP mỗi thư
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Chọn Nhân Vật (Char) muốn gửi thư *
                  </label>
                  <select
                    value={fbCharId}
                    onChange={(e) => setFbCharId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  >
                    <option value="__all__">✨ Toàn Bộ Kệ Bánh Nhân Vật</option>
                    {characters.map((char) => (
                      <option key={char.id} value={char.id}>
                        🧁 {char.name} {char.genre ? `(${char.genre})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Loại Feedback Char
                  </label>
                  <select
                    value={fbType}
                    onChange={(e) => setFbType(e.target.value as SweetCharFeedbackType)}
                    className="w-full h-10 px-3 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  >
                    {(Object.keys(CHAR_FEEDBACK_TYPE_META) as SweetCharFeedbackType[]).map(
                      (key) => (
                        <option key={key} value={key}>
                          {CHAR_FEEDBACK_TYPE_META[key].emoji}{' '}
                          {CHAR_FEEDBACK_TYPE_META[key].label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Tên người gửi thư
                  </label>
                  <input
                    type="text"
                    value={fbSender}
                    onChange={(e) => setFbSender(e.target.value)}
                    placeholder="VD: Chủ Tiệm Bánh / Khách Quen..."
                    className="w-full h-10 px-3.5 rounded-xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>
              </div>

              {/* Star Rating & Stamp Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Đánh giá độ yêu thích cho Char
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFbRating(star)}
                        className={`h-9 px-3 rounded-xl text-xs font-bold border inline-flex items-center gap-1 transition-all cursor-pointer ${
                          fbRating >= star
                            ? 'bg-amber-100 border-amber-400 text-amber-900'
                            : 'bg-white/60 dark:bg-black/20 border-[var(--tbgm-border)] text-[var(--tbgm-muted)]'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            fbRating >= star
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-[var(--tbgm-muted)]'
                          }`}
                        />
                        <span>{star}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                    Chọn tem cảm xúc
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {MAIL_STAMPS.map((stamp) => (
                      <button
                        key={stamp}
                        type="button"
                        onClick={() => setFbStamp(stamp)}
                        className={`w-8 h-8 rounded-lg text-base flex items-center justify-center border transition-all cursor-pointer ${
                          fbStamp === stamp
                            ? 'border-[var(--tbgm-primary)] bg-pink-500/20 scale-110 shadow-xs'
                            : 'border-[var(--tbgm-border)] bg-white/60 dark:bg-black/20'
                        }`}
                      >
                        {stamp}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--tbgm-muted)] mb-1">
                  Nội dung Feedback / Góp ý cho Char *
                </label>
                <textarea
                  rows={3}
                  value={fbContent}
                  onChange={(e) => setFbContent(e.target.value)}
                  placeholder="Viết cảm nhận của bạn về tính cách, lời chào mở đầu, cốt truyện, hoặc đề xuất thêm kịch bản / trang phục mới cho nhân vật này..."
                  className="w-full p-3.5 rounded-2xl text-sm bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none focus:border-[var(--tbgm-primary)] resize-y"
                />
              </div>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="submit"
                  className="h-10 px-6 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Gửi Thư Feedback Char
                </button>
              </div>
            </form>
          )}

          {/* Filter & Search Bar for Char Feedback */}
          <div className="bakery-card rounded-2xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={fbFilterCharId}
                onChange={(e) => setFbFilterCharId(e.target.value)}
                className="h-9 px-3 rounded-xl text-xs font-bold bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
              >
                <option value="all">Tất cả Nhân Vật ({mailbox.charFeedbacks.length})</option>
                <option value="__all__">✨ Toàn Bộ Kệ Bánh Nhân Vật</option>
                {characters.map((char) => (
                  <option key={char.id} value={char.id}>
                    🧁 {char.name}
                  </option>
                ))}
              </select>

              <select
                value={fbFilterType}
                onChange={(e) =>
                  setFbFilterType(e.target.value as 'all' | SweetCharFeedbackType)
                }
                className="h-9 px-3 rounded-xl text-xs font-bold bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
              >
                <option value="all">Tất cả loại Feedback</option>
                {(Object.keys(CHAR_FEEDBACK_TYPE_META) as SweetCharFeedbackType[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {CHAR_FEEDBACK_TYPE_META[key].emoji}{' '}
                      {CHAR_FEEDBACK_TYPE_META[key].label}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="relative flex-1 sm:w-56 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-[var(--tbgm-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên Char hoặc nội dung..."
                className="w-full h-9 pl-8 pr-3 rounded-xl text-xs bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)] focus:outline-none"
              />
            </div>
          </div>

          {/* Char Feedback Cards Grid */}
          {filteredCharFeedbacks.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center space-y-2">
              <div className="text-4xl">🧁</div>
              <p className="font-display font-bold text-base">
                Chưa có bức thư Feedback Char nào
              </p>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Hãy chọn một nhân vật ở khung phía trên để gửi cảm nhận hoặc góp ý kịch bản nhé!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCharFeedbacks.map((item) => {
                const typeMeta =
                  CHAR_FEEDBACK_TYPE_META[item.feedbackType] ||
                  CHAR_FEEDBACK_TYPE_META.appreciation;
                const statusMeta =
                  CHAR_FEEDBACK_STATUS_META[item.status] ||
                  CHAR_FEEDBACK_STATUS_META.received;
                const linkedChar =
                  item.characterId !== '__all__'
                    ? characters.find((c) => c.id === item.characterId)
                    : null;
                const avatarSrc = linkedChar?.avatar || item.characterAvatar;

                return (
                  <div
                    key={item.id}
                    className={`bakery-card rounded-3xl p-5 flex flex-col justify-between gap-3.5 ${
                      item.pinned ? 'ring-2 ring-[var(--tbgm-primary)]' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.pinned && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[var(--tbgm-primary)] text-white inline-flex items-center gap-1">
                              <Pin className="w-3 h-3" /> Ghim
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${typeMeta.badgeClass}`}
                          >
                            {typeMeta.emoji} {typeMeta.label}
                          </span>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.emoji} {statusMeta.label}
                        </span>
                      </div>

                      {/* Character Target Badge + Rating */}
                      <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/60 dark:bg-black/20 border border-[var(--tbgm-border)]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {avatarSrc ? (
                            <img
                              src={avatarSrc}
                              alt={item.characterName}
                              className="w-10 h-10 rounded-xl object-cover border border-[var(--tbgm-border)] shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-[var(--tbgm-primary)] text-white flex items-center justify-center text-lg shrink-0">
                              {item.stamp || '🧁'}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-display font-extrabold text-sm truncate">
                              {item.characterName}
                            </div>
                            <p className="text-[11px] text-[var(--tbgm-muted)] truncate">
                              Gửi bởi <strong>{item.senderName}</strong> ·{' '}
                              {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < (item.rating || 5)
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          {linkedChar && (
                            <button
                              type="button"
                              onClick={() => openCharacterDetail(linkedChar.id)}
                              className="text-[11px] font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <UserCheck className="w-3 h-3" />
                              Xem hồ sơ Char
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm whitespace-pre-line leading-relaxed bg-white/60 dark:bg-black/20 p-3.5 rounded-2xl border border-[var(--tbgm-border)]">
                        {item.content}
                      </p>

                      {item.ownerReply && (
                        <div className="rounded-2xl bg-amber-50/90 text-amber-950 border border-amber-300 p-3 text-xs space-y-1">
                          <div className="font-bold flex items-center gap-1.5">
                            <span>👑 Phản hồi của Chủ Tiệm:</span>
                          </div>
                          <p className="whitespace-pre-line">{item.ownerReply}</p>
                        </div>
                      )}

                      {replyingId === item.id && (
                        <div className="space-y-2 pt-1">
                          <textarea
                            rows={2}
                            value={replyDraft}
                            onChange={(e) => setReplyDraft(e.target.value)}
                            placeholder="Nhập phản hồi của Chủ Tiệm cho Feedback Char này..."
                            className="w-full p-2.5 rounded-xl text-xs bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(null);
                                setReplyDraft('');
                              }}
                              className="px-3 py-1 rounded-lg text-xs font-semibold bg-black/5 dark:bg-white/10 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveOwnerReply('feedback', item.id)}
                              className="px-3 py-1 rounded-lg text-xs font-bold bakery-btn-primary cursor-pointer"
                            >
                              Lưu phản hồi
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--tbgm-border)]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleLikeCharFeedback(item.id)}
                          className="h-8 px-3 rounded-xl text-xs font-bold bg-rose-100 text-rose-700 border border-rose-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                          <span>{item.likes || 0}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyText(
                              item.id,
                              `[Feedback Char: ${item.characterName}] (${item.rating}⭐)\n${item.content}`,
                              'nội dung Feedback Char'
                            )
                          }
                          className="h-8 px-2.5 rounded-xl text-xs font-semibold bg-white/70 dark:bg-black/20 border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>Copy</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isAdmin && (
                          <>
                            <select
                              value={item.status}
                              onChange={(e) =>
                                handleChangeCharFeedbackStatus(
                                  item.id,
                                  e.target.value as SweetCharFeedbackStatus
                                )
                              }
                              className="h-8 px-2 rounded-xl text-[11px] font-bold bg-white/80 dark:bg-black/20 border border-[var(--tbgm-border)]"
                            >
                              <option value="received">📬 Đã nhận thư</option>
                              <option value="tuning">🛠️ Đang tinh chỉnh Char</option>
                              <option value="updated">✅ Đã cập nhật cho Char</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleTogglePinCharFeedback(item.id)}
                              title="Ghim Feedback này lên đầu"
                              className={`h-8 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                                item.pinned
                                  ? 'bg-[var(--tbgm-primary)] text-white border-[var(--tbgm-primary)]'
                                  : 'bg-white/70 dark:bg-black/20 border-[var(--tbgm-border)]'
                              }`}
                            >
                              📌
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(item.id);
                                setReplyDraft(item.ownerReply || '');
                              }}
                              className="h-8 px-2.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 cursor-pointer"
                            >
                              👑 Phản hồi
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteCharFeedback(item.id)}
                          title="Xóa thư này"
                          className="h-8 px-2.5 rounded-xl text-xs text-rose-600 hover:bg-rose-100 inline-flex items-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
