import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  BookOpen,
  ClipboardPaste,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Heart,
  History,
  Link2,
  Loader2,
  Moon,
  QrCode,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { MagicOvenLoader } from '../components/MagicOvenLoader';
import {
  buildCharacterInviteCopyText,
  buildCharacterWebShareUrl,
  parseBatchGgaiLinks,
} from '../utils/characterShareUtils';
import { useDreamNightState } from '../utils/dreamNightStore';
import {
  buildFullCharacterPrompt,
  characterHasTag,
  downloadJsonFile,
  formatDateTimeVi,
  getVisibleGgaiSlotsForCharacter,
  sanitizeExternalHttpUrl,
  slugifyFilename,
} from '../utils/helpers';
import type { Character, GgaiRoleLinks } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';

type DetailTab =
  | 'profile'
  | 'personality'
  | 'backstory'
  | 'relationships'
  | 'world'
  | 'prompt'
  | 'greeting'
  | 'rules'
  | 'notes'
  | 'versions';

const TABS: Array<{ id: DetailTab; label: string }> = [
  { id: 'profile', label: 'Hồ sơ & Ngoại hình' },
  { id: 'personality', label: 'Tính cách & Giọng nói' },
  { id: 'backstory', label: 'Backstory' },
  { id: 'relationships', label: 'Quan hệ' },
  { id: 'world', label: 'Thế giới' },
  { id: 'prompt', label: 'Prompt' },
  { id: 'greeting', label: 'Greeting' },
  { id: 'rules', label: 'Rules' },
  { id: 'notes', label: 'Ghi chú' },
  { id: 'versions', label: 'Phiên bản' },
];

const NP_AUDIO_HIDDEN_TABS: readonly DetailTab[] = [
  'profile',
  'personality',
  'backstory',
  'relationships',
];

function isNpOrAudioChar(char?: Pick<Character, 'charMode' | 'genre' | 'tags'> | null): boolean {
  if (!char || char.charMode === 'open_world') return false;
  const genreNorm = (char.genre || '').trim().toLowerCase();
  if (genreNorm === 'np' || genreNorm === 'audio') return true;
  const tags = Array.isArray(char.tags) ? char.tags : [];
  return (
    characterHasTag(tags, 'NP') ||
    characterHasTag(tags, 'Audio') ||
    tags.some((t) => /^(?:np|audio|np\s*\/?\s*audio)$/i.test(t.trim()))
  );
}

export const CharacterDetailPage: React.FC = () => {
  const {
    characters,
    pastryCategories,
    selectedCharacterId,
    isAdmin,
    setRoute,
    openCharacterEditor,
    toggleFavoriteCharacter,
    duplicateCharacter,
    deleteCharacter,
    restoreCharacterVersion,
    saveCharacter,
    pushToast,
  } = useBakery();

  const char = characters.find((c) => c.id === selectedCharacterId);
  const isNpAudio = isNpOrAudioChar(char);
  const visibleTabs = isNpAudio
    ? TABS.filter((t) => !NP_AUDIO_HIDDEN_TABS.includes(t.id))
    : TABS;

  const [tab, setTab] = useState<DetailTab>(() =>
    char?.charMode === 'open_world' || isNpOrAudioChar(char) ? 'world' : 'profile'
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [quickNote, setQuickNote] = useState('');
  const [editingNote, setEditingNote] = useState(false);
  const [editingGgaiLinks, setEditingGgaiLinks] = useState(false);
  const [draftGgaiLinks, setDraftGgaiLinks] = useState<GgaiRoleLinks>({});
  const [showBatchPaste, setShowBatchPaste] = useState(false);
  const [batchPasteText, setBatchPasteText] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [dreamNightState, updateDreamNightState] = useDreamNightState();
  const [darkPersonaFlipped, setDarkPersonaFlipped] = useState(false);
  const [editingDarkLore, setEditingDarkLore] = useState(false);
  const [darkTitleDraft, setDarkTitleDraft] = useState('');
  const [darkQuoteDraft, setDarkQuoteDraft] = useState('');
  const [darkLoreDraft, setDarkLoreDraft] = useState('');

  // Gemini AI 'Gợi ý ý tưởng' (Personality & Mini-Lore based on character tags)
  const [showIdeaPanel, setShowIdeaPanel] = useState(false);
  const [ideaFocus, setIdeaFocus] = useState<'both' | 'personality' | 'lore'>('both');
  const [ideaCustomHint, setIdeaCustomHint] = useState('');
  const [ideaLoading, setIdeaLoading] = useState(false);
  const [ideaError, setIdeaError] = useState<string | null>(null);
  const [generatedIdea, setGeneratedIdea] = useState<{
    personalityIdea: string;
    loreStory: string;
    hooks: string[];
  } | null>(null);

  useEffect(() => {
    setTab(char?.charMode === 'open_world' || isNpOrAudioChar(char) ? 'world' : 'profile');
    setEditingGgaiLinks(false);
    setShowBatchPaste(false);
    setBatchPasteText('');
    setQrModalOpen(false);
    setDarkPersonaFlipped(false);
    setEditingDarkLore(false);
    setShowIdeaPanel(false);
    setIdeaError(null);
    setGeneratedIdea(null);
    setIdeaCustomHint('');
  }, [selectedCharacterId, char?.charMode, isNpAudio]);

  if (!char) {
    return (
      <div className="bakery-card rounded-3xl p-10 text-center max-w-lg mx-auto my-8">
        <div className="text-4xl mb-2">🧁</div>
        <h2 className="font-display font-bold text-xl">Không tìm thấy hồ sơ nhân vật</h2>
        <p className="text-sm text-[var(--tbgm-muted)] mt-1">
          Có thể chiếc bánh này đã được lấy khỏi kệ.
        </p>
        <button
          type="button"
          onClick={() => setRoute('vault')}
          className="mt-4 h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
        >
          Quay lại Kho Nhân Vật
        </button>
      </div>
    );
  }

  const fullPrompt = buildFullCharacterPrompt(char);
  const visibleGgaiSlots = getVisibleGgaiSlotsForCharacter(char.tags);
  const configuredGgaiCount = visibleGgaiSlots.filter((slot) =>
    Boolean(sanitizeExternalHttpUrl(char.ggaiLinks?.[slot.key]))
  ).length;

  const openGgaiQuickEditor = () => {
    setDraftGgaiLinks({
      bl: char.ggaiLinks?.bl || '',
      bg: char.ggaiLinks?.bg || '',
      gl: char.ggaiLinks?.gl || '',
      gb: char.ggaiLinks?.gb || '',
    });
    setEditingGgaiLinks(true);
  };

  const handleSaveGgaiLinks = async () => {
    const cleaned: GgaiRoleLinks = {
      ...(char.ggaiLinks || {}),
      bl: (draftGgaiLinks.bl || '').trim(),
      bg: (draftGgaiLinks.bg || '').trim(),
      gl: (draftGgaiLinks.gl || '').trim(),
      gb: (draftGgaiLinks.gb || '').trim(),
    };

    for (const slot of visibleGgaiSlots) {
      const val = cleaned[slot.key];
      if (val && !sanitizeExternalHttpUrl(val)) {
        pushToast(`Link ${slot.tag} chưa hợp lệ (cần dạng https://...).`, 'error');
        return;
      }
    }

    const ok = await saveCharacter(
      { ...char, ggaiLinks: cleaned },
      'Cập nhật link Chat Role GGAI'
    );
    if (ok) {
      setEditingGgaiLinks(false);
      pushToast('Đã lưu link Chat Role GGAI! ✨', 'sparkle');
    }
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(fullPrompt);
      pushToast('Đã sao chép toàn bộ Prompt! ♡', 'sparkle');
    } catch {
      pushToast('Không thể sao chép tự động, bạn có thể bôi đen sao chép nhé.', 'error');
    }
  };

  const handleCopyWebShareLink = () => {
    const shareUrl = buildCharacterWebShareUrl(char.id);
    void navigator.clipboard.writeText(shareUrl);
    pushToast(`Đã sao chép Link Web của "${char.name}"! 🔗`, 'sparkle');
  };

  const handleCopyInviteCard = () => {
    void navigator.clipboard.writeText(buildCharacterInviteCopyText(char));
    pushToast(`Đã sao chép Thiệp Mời kèm Link của "${char.name}"! 💌`, 'sparkle');
  };

  const handleOpenQrModal = async () => {
    const shareUrl = buildCharacterWebShareUrl(char.id);
    setQrModalOpen(true);
    try {
      const url = await QRCode.toDataURL(shareUrl, {
        width: 260,
        margin: 2,
        color: { dark: '#4a1d32', light: '#fff9fb' },
      });
      setQrDataUrl(url);
    } catch {
      setQrDataUrl('');
    }
  };

  const handleApplyBatchPaste = () => {
    const allowedKeys = visibleGgaiSlots.map((s) => s.key);
    const { parsed, matchedCount } = parseBatchGgaiLinks(batchPasteText, allowedKeys);
    if (matchedCount === 0) {
      pushToast('Chưa tìm thấy đường dẫn https://... hợp lệ nào trong đoạn vừa dán.', 'error');
      return;
    }
    setDraftGgaiLinks((prev) => ({
      ...prev,
      ...parsed,
    }));
    setBatchPasteText('');
    setShowBatchPaste(false);
    pushToast(`Đã tự động điền ${matchedCount} link GGAI vào khung! ✨`, 'sparkle');
  };

  const handlePasteSlot = async (key: keyof GgaiRoleLinks, tag: string) => {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (!text) {
        pushToast('Khay nhớ tạm đang trống.', 'info');
        return;
      }
      setDraftGgaiLinks((prev) => ({ ...prev, [key]: text }));
      pushToast(`Đã dán link vào tuyến ${tag}! 🔗`, 'sparkle');
    } catch {
      pushToast('Bạn dùng Ctrl+V trực tiếp vào ô giúp mình nhé.', 'info');
    }
  };

  const handleExportJson = () => {
    downloadJsonFile(`${slugifyFilename(char.name)}.json`, {
      exportVersion: '1.0.0',
      type: 'tbgm-character-card',
      createdAt: Date.now(),
      character: char,
    });
    pushToast('Đã xuất file JSON nhân vật! ♡', 'sparkle');
  };

  const handleSaveQuickNote = async () => {
    const ok = await saveCharacter({ ...char, notes: quickNote }, 'Cập nhật ghi chú riêng');
    if (ok) setEditingNote(false);
  };

  const handleGenerateCharacterIdeas = async (
    focusOverride?: 'both' | 'personality' | 'lore'
  ) => {
    const activeFocus = focusOverride || ideaFocus;
    if (focusOverride) {
      setIdeaFocus(focusOverride);
    }
    setShowIdeaPanel(true);
    setIdeaLoading(true);
    setIdeaError(null);

    try {
      const existingContext = [
        char.slogan && `Slogan: ${char.slogan}`,
        char.roleTitle && `Vai trò/Địa vị: ${char.roleTitle}`,
        char.personality.summary && `Tính cách hiện có: ${char.personality.summary}`,
        char.backstory.past && `Quá khứ hiện có: ${char.backstory.past}`,
        char.world && `Thế giới: ${char.world}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await fetch('/api/generate-character-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: char.name,
          charMode: char.charMode || 'single',
          genre: char.genre,
          tags: char.tags,
          focus: activeFocus,
          customHint: ideaCustomHint.trim(),
          existingContext,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        personalityIdea?: string;
        loreStory?: string;
        hooks?: string[];
        error?: string;
      };

      if (!response.ok) {
        const errMsg =
          data.error ||
          'Không thể tạo gợi ý ý tưởng lúc này. Bạn đợi vài giây rồi bấm thử lại nhé!';
        setIdeaError(errMsg);
        pushToast(errMsg, 'error');
        return;
      }

      setGeneratedIdea({
        personalityIdea: data.personalityIdea || '',
        loreStory: data.loreStory || '',
        hooks: Array.isArray(data.hooks) ? data.hooks : [],
      });
      pushToast(`Đã tạo gợi ý tính cách & lore theo tag của ${char.name}! ✨`, 'sparkle');
    } catch {
      const errMsg = 'Lỗi kết nối máy chủ AI. Bạn vui lòng thử lại sau giây lát nhé!';
      setIdeaError(errMsg);
      pushToast(errMsg, 'error');
    } finally {
      setIdeaLoading(false);
    }
  };

  const handleApplyPersonalityIdea = async () => {
    if (!generatedIdea?.personalityIdea) return;
    const current = (char.personality.summary || '').trim();
    const nextSummary = current
      ? `${current}\n\n[Gợi ý chiều sâu theo Tags]:\n${generatedIdea.personalityIdea}`
      : generatedIdea.personalityIdea;
    const ok = await saveCharacter(
      {
        ...char,
        personality: {
          ...char.personality,
          summary: nextSummary,
        },
      },
      'Bổ sung mô tả tính cách từ AI Gợi ý ý tưởng'
    );
    if (ok) {
      pushToast('Đã lưu mô tả tính cách vào hồ sơ nhân vật! 💫', 'sparkle');
      setTab('personality');
    }
  };

  const handleApplyLoreToBackstory = async () => {
    if (!generatedIdea?.loreStory) return;
    const current = (char.backstory.past || '').trim();
    const nextPast = current
      ? `${current}\n\n[Giai thoại / Lore theo Tags]:\n${generatedIdea.loreStory}`
      : generatedIdea.loreStory;
    const ok = await saveCharacter(
      {
        ...char,
        backstory: {
          ...char.backstory,
          past: nextPast,
        },
      },
      'Bổ sung câu chuyện nhỏ (Lore) từ AI Gợi ý ý tưởng'
    );
    if (ok) {
      pushToast('Đã lưu câu chuyện nhỏ (Lore) vào mục Backstory! 📜', 'sparkle');
      setTab('backstory');
    }
  };

  const InfoRow: React.FC<{ label: string; value?: string }> = ({ label, value }) => {
    if (!value || !value.trim()) return null;
    return (
      <div className="py-2 border-b border-[var(--tbgm-border)] last:border-b-0">
        <div className="text-xs font-bold text-[var(--tbgm-muted)]">{label}</div>
        <div className="text-sm mt-0.5 whitespace-pre-wrap leading-relaxed">{value}</div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setRoute('vault')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Kệ Bánh</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyWebShareLink}
            className="h-9 px-3.5 rounded-full text-xs font-bold border border-rose-300/80 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/50 text-[var(--tbgm-primary)] inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--tbgm-primary)]"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Lấy Link Web</span>
          </button>
          <button
            type="button"
            onClick={handleCopyInviteCard}
            className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            <span>Thiệp Mời</span>
          </button>
          <button
            type="button"
            onClick={() => void handleOpenQrModal()}
            className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
            <span>Mã QR</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!showIdeaPanel) {
                setShowIdeaPanel(true);
                if (!generatedIdea && !ideaLoading) {
                  void handleGenerateCharacterIdeas('both');
                }
              } else {
                void handleGenerateCharacterIdeas(ideaFocus);
              }
            }}
            disabled={ideaLoading}
            className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
          >
            {ideaLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Gợi ý ý tưởng</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Sao chép Prompt</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất JSON</span>
          </button>
        </div>
      </div>

      {/* GEMINI AI 'GỢI Ý Ý TƯỞNG' PANEL (PERSONALITY & MINI-LORE BASED ON TAGS) */}
      {showIdeaPanel && (
        <section className="bakery-card rounded-3xl p-4 sm:p-5 border-2 border-rose-300/90 dark:border-rose-800/80 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--tbgm-primary)]">
                <Wand2 className="w-4 h-4" />
                <span>GEMINI AI · GỢI Ý Ý TƯỞNG TÍNH CÁCH &amp; CÂU CHUYỆN NHỎ (LORE) THEO TAGS</span>
              </div>
              <h2 className="font-display font-bold text-base sm:text-lg">
                ✨ Gợi ý ý tưởng sáng tạo cho {char.name}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-xs font-semibold text-[var(--tbgm-muted)]">
                  Dựa trên các tag hiện có:
                </span>
                {char.tags.length > 0 ? (
                  char.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/60 text-[11px] font-bold text-[var(--tbgm-primary)]"
                    >
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-[var(--tbgm-muted)]">
                    (Chưa gắn tag — AI sẽ gợi ý dựa trên thể loại {char.genre})
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIdeaPanel(false)}
              className="w-8 h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer shrink-0"
              aria-label="Đóng khung gợi ý ý tưởng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Controls: Focus Selector + Custom Hint + Generate Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="inline-flex rounded-2xl p-1 bg-rose-50/80 dark:bg-black/30 border border-[var(--tbgm-border)] shrink-0">
              {(
                [
                  { id: 'both', label: '✨ Cả Tính cách & Lore' },
                  { id: 'personality', label: '💫 Mô tả Tính cách' },
                  { id: 'lore', label: '📜 Câu chuyện Lore' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIdeaFocus(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    ideaFocus === opt.id
                      ? 'bg-[var(--tbgm-primary)] text-white shadow-2xs'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={ideaCustomHint}
              onChange={(e) => setIdeaCustomHint(e.target.value)}
              placeholder="Gợi ý thêm (tùy chọn, VD: đêm mưa kỷ niệm, bí mật gia tộc, nét ngoài lạnh trong ấm...)"
              className="flex-1 h-9 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/30 text-xs focus:outline-none focus:border-[var(--tbgm-primary)]"
            />

            <button
              type="button"
              onClick={() => void handleGenerateCharacterIdeas(ideaFocus)}
              disabled={ideaLoading}
              className="h-9 px-4 rounded-2xl text-xs font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
            >
              {ideaLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang dệt ý tưởng...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{generatedIdea ? 'Tạo gợi ý mới' : 'Gợi ý ngay'}</span>
                </>
              )}
            </button>
          </div>

          {ideaError && (
            <div className="p-3 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/40 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
              <span>{ideaError}</span>
              <button
                type="button"
                onClick={() => void handleGenerateCharacterIdeas(ideaFocus)}
                className="px-3 py-1 rounded-xl bg-rose-600 text-white font-bold shrink-0 cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {ideaLoading && (
            <div className="py-2">
              <MagicOvenLoader
                variant="compact"
                title="Lò Nướng Ý Tưởng Phép Thuật"
                message={`Đang nướng tính cách & câu chuyện cho ${char.name}...`}
                subtitle={`Phân tích tổ hợp tag (${char.tags.slice(0, 4).join(', ') || char.genre}) để dệt nên chiều sâu nhân vật...`}
              />
            </div>
          )}

          {generatedIdea && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Personality Description Card */}
              {generatedIdea.personalityIdea && (
                <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-primary)] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 shrink-0" />
                        <span>Mô tả Tính cách &amp; Chiều sâu tâm lý</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(generatedIdea.personalityIdea);
                          pushToast('Đã sao chép gợi ý mô tả tính cách! ✨', 'sparkle');
                        }}
                        className="h-7 px-2.5 rounded-xl border border-[var(--tbgm-border)] text-[11px] font-bold inline-flex items-center gap-1 hover:border-rose-400 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Sao chép</span>
                      </button>
                    </div>
                    <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed text-[var(--tbgm-text)]">
                      {generatedIdea.personalityIdea}
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="pt-2 border-t border-[var(--tbgm-border)] flex justify-end">
                      <button
                        type="button"
                        onClick={() => void handleApplyPersonalityIdea()}
                        className="h-8 px-3 rounded-xl text-xs font-bold bg-rose-100/90 dark:bg-rose-950/70 text-[var(--tbgm-primary)] hover:bg-rose-200/80 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Lưu bổ sung vào Tính cách nhân vật</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mini-Lore Story Card */}
              {generatedIdea.loreStory && (
                <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-sm sm:text-base text-[var(--tbgm-primary)] flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <span>Câu chuyện nhỏ / Giai thoại Lore</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(generatedIdea.loreStory);
                          pushToast('Đã sao chép câu chuyện nhỏ (Lore)! 📜', 'sparkle');
                        }}
                        className="h-7 px-2.5 rounded-xl border border-[var(--tbgm-border)] text-[11px] font-bold inline-flex items-center gap-1 hover:border-rose-400 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Sao chép</span>
                      </button>
                    </div>
                    <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed text-[var(--tbgm-text)]">
                      {generatedIdea.loreStory}
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="pt-2 border-t border-[var(--tbgm-border)] flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => void handleApplyLoreToBackstory()}
                        className="h-8 px-3 rounded-xl text-xs font-bold bg-rose-100/90 dark:bg-rose-950/70 text-[var(--tbgm-primary)] hover:bg-rose-200/80 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Lưu bổ sung vào Backstory</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Roleplay Hooks from Tags */}
              {generatedIdea.hooks.length > 0 && (
                <div className="lg:col-span-2 p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/60 dark:bg-rose-950/25 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-[var(--tbgm-primary)]">
                      🎭 Gợi ý Tình huống &amp; Móc nối Cốt truyện từ Tags
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(
                          generatedIdea.hooks.map((h, i) => `${i + 1}. ${h}`).join('\n')
                        );
                        pushToast('Đã sao chép các móc nối cốt truyện! ✨', 'sparkle');
                      }}
                      className="text-[11px] font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Sao chép tất cả</span>
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    {generatedIdea.hooks.map((hook, idx) => (
                      <li
                        key={idx}
                        className="p-2.5 rounded-xl bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)] leading-relaxed"
                      >
                        <strong className="text-[var(--tbgm-primary)]">#{idx + 1}:</strong> {hook}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* PROMINENT FULL-WIDTH GGAI DIRECT CHAT ROLE ACCESS FRAME */}
      <section className="bakery-card char-feature-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        {editingGgaiLinks && isAdmin ? (
          <div className="space-y-3.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg flex items-center gap-2 text-[var(--tbgm-text)]">
                  <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--tbgm-primary)] shrink-0" />
                  <span>Gắn / Sửa Link GGAI ({configuredGgaiCount}/{visibleGgaiSlots.length})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowBatchPaste((v) => !v)}
                className="h-8 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--tbgm-primary)]"
              >
                <Wand2 className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
                <span>Dán Hàng Loạt Thông Minh</span>
              </button>
            </div>

            {showBatchPaste && (
              <div className="p-3 rounded-2xl border border-rose-300/80 dark:border-rose-800 bg-rose-50/75 dark:bg-rose-950/30 space-y-2">
                <div className="text-[11px] font-bold text-[var(--tbgm-primary)]">
                  ✨ Dán nhiều link cùng lúc (VD: `BL: https://...`, `BG: https://...` hoặc mỗi dòng 1 link)
                </div>
                <textarea
                  rows={3}
                  value={batchPasteText}
                  onChange={(e) => setBatchPasteText(e.target.value)}
                  placeholder={'BL: https://...\nBG: https://...'}
                  className="w-full p-2.5 rounded-xl border border-[var(--tbgm-border)] bg-white/95 dark:bg-black/45 text-xs focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBatchPaste(false)}
                    className="h-7 px-3 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyBatchPaste}
                    className="h-7 px-3.5 rounded-full text-[11px] font-bold bakery-btn-primary cursor-pointer"
                  >
                    Tự Động Điền
                  </button>
                </div>
              </div>
            )}

            <div
              className={`grid grid-cols-1 ${
                visibleGgaiSlots.length === 1
                  ? 'max-w-md'
                  : visibleGgaiSlots.length === 2
                    ? 'sm:grid-cols-2'
                    : visibleGgaiSlots.length === 4
                      ? 'sm:grid-cols-2 lg:grid-cols-4'
                      : 'sm:grid-cols-2 lg:grid-cols-3'
              } gap-3`}
            >
              {visibleGgaiSlots.map((slot) => {
                const rawVal = draftGgaiLinks[slot.key] || '';
                const safeUrl = sanitizeExternalHttpUrl(rawVal);
                const hasInvalid = Boolean(rawVal.trim()) && !safeUrl;
                return (
                  <div
                    key={slot.key}
                    className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 space-y-1.5"
                  >
                    <label className="text-xs font-bold text-[var(--tbgm-text)] flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1">
                        <span>{slot.emoji}</span>
                        <span>Tuyến {slot.tag}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handlePasteSlot(slot.key, slot.tag)}
                          className="text-[11px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <ClipboardPaste className="w-3 h-3" />
                          <span>Dán</span>
                        </button>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-[var(--tbgm-primary)] hover:underline inline-flex items-center gap-0.5"
                          >
                            <span>Mở thử</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </label>
                    <input
                      type="url"
                      value={rawVal}
                      onChange={(e) =>
                        setDraftGgaiLinks((prev) => ({
                          ...prev,
                          [slot.key]: e.target.value,
                        }))
                      }
                      placeholder={slot.placeholder}
                      className={`w-full h-9 px-3 rounded-xl border bg-white/95 dark:bg-black/40 text-xs focus:outline-none ${
                        hasInvalid
                          ? 'border-rose-500 focus:border-rose-600'
                          : 'border-[var(--tbgm-border)] focus:border-[var(--tbgm-primary)]'
                      }`}
                    />
                    {hasInvalid && (
                      <p className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                        Link cần dạng https://...
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[var(--tbgm-muted)]">
                Khung link hiển thị công khai tự động khớp theo tuyến đã gắn thẻ ({visibleGgaiSlots.map((s) => s.tag).join(' · ')}).
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingGgaiLinks(false)}
                  className="h-9 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hủy</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveGgaiLinks()}
                  className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu link GGAI</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-100/90 dark:bg-rose-950/60 text-[var(--tbgm-primary)] inline-flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg leading-tight">
                    Vào Chat Role GGAI ({configuredGgaiCount}/{visibleGgaiSlots.length} tuyến sẵn sàng)
                  </h2>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Chọn tuyến bạn yêu thích để mở thẳng trang nhập vai GGAI hoặc sao chép link nhanh.
                  </p>
                </div>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={openGgaiQuickEditor}
                  className="h-8 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Gắn / Sửa link GGAI</span>
                </button>
              )}
            </div>

            <div
              className={`grid grid-cols-1 ${
                visibleGgaiSlots.length === 1
                  ? 'max-w-md'
                  : visibleGgaiSlots.length === 2
                    ? 'sm:grid-cols-2'
                    : visibleGgaiSlots.length === 4
                      ? 'sm:grid-cols-2 lg:grid-cols-4'
                      : 'sm:grid-cols-2 lg:grid-cols-3'
              } gap-3`}
            >
              {visibleGgaiSlots.map((slot) => {
                const safeUrl = sanitizeExternalHttpUrl(char.ggaiLinks?.[slot.key]);
                return (
                  <div
                    key={slot.key}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 ${
                      safeUrl
                        ? 'border-rose-300/80 dark:border-rose-800/80 bg-rose-50/75 dark:bg-rose-950/30'
                        : 'border-dashed border-[var(--tbgm-border)] bg-white/50 dark:bg-black/20'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold flex items-center gap-1.5">
                        <span>{slot.emoji}</span>
                        <span>Tuyến {slot.tag}</span>
                      </div>
                      <div className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                        {safeUrl ? 'Đã gắn link sẵn sàng' : 'Chưa gắn link GGAI'}
                      </div>
                    </div>

                    {safeUrl ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(safeUrl);
                            pushToast(`Đã sao chép link GGAI tuyến ${slot.tag}! 🔗`, 'sparkle');
                          }}
                          className="w-8 h-8 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/40 hover:border-[var(--tbgm-primary)] inline-flex items-center justify-center cursor-pointer"
                          title={`Sao chép link tuyến ${slot.tag}`}
                          aria-label={`Sao chép link tuyến ${slot.tag}`}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-8 px-3 rounded-xl bakery-btn-primary text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Vào Chat</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ) : (
                      <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] px-2.5 py-1 rounded-xl bg-white/70 dark:bg-black/30 border border-[var(--tbgm-border)] shrink-0">
                        Trống
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT STICKY PORTRAIT PANEL (with 3D Sweet vs. Dark Persona Flip) */}
        <aside className="lg:col-span-4 bakery-card rounded-3xl overflow-hidden lg:sticky lg:top-20">
          {(() => {
            const customDark = dreamNightState.darkPersonas[char.id];
            const darkTitle = customDark?.title || `${char.name} · Bóng Đêm Nửa Đêm`;
            const darkQuote =
              customDark?.quote ||
              `“Sau 00:00, khi ánh đèn tiệm bánh tắt hết, chỉ còn mình ta nhớ rõ mọi bí mật của ngươi...”`;
            const darkLore =
              customDark?.lore ||
              `Phiên bản hắc hóa ẩn giấu sau nụ cười ngọt ngào của ${char.name}${char.world ? ` tại ${char.world}` : ''}. Bề ngoài dịu dàng như kem vani, nhưng trong đêm khuya lại mang một trái tim chiếm hữu và đầy bí ẩn.`;

            return (
              <>
                <div className="aspect-[4/4] w-full tbgm-flip-scene relative">
                  <div className={`tbgm-flip-card w-full h-full ${darkPersonaFlipped ? 'is-flipped' : ''}`}>
                    {/* FRONT FACE: Sweet Normal Portrait */}
                    <div className="tbgm-flip-face w-full h-full bg-rose-100/70 dark:bg-rose-950/40 overflow-hidden">
                      {char.avatar ? (
                        <img
                          src={char.avatar}
                          alt={char.name}
                          referrerPolicy="no-referrer"
                          style={{
                            objectPosition:
                              !char.avatarPosition || char.avatarPosition.trim().toLowerCase() === 'center'
                                ? 'center top'
                                : char.avatarPosition,
                          }}
                          className={`w-full h-full ${char.avatarFit === 'contain' ? 'object-contain' : 'object-cover'}`}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center">
                          <span className="text-6xl">{char.emoji || '🧁'}</span>
                        </div>
                      )}
                    </div>

                    {/* BACK FACE: Dark Persona Gothic Lore */}
                    <div className="tbgm-flip-face tbgm-flip-face-back w-full h-full bg-gradient-to-br from-[#160722] via-[#2a0c38] to-[#120418] text-purple-100 p-5 flex flex-col justify-between overflow-y-auto border-b border-fuchsia-500/40">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-fuchsia-400/50 bg-black/50 shrink-0 flex items-center justify-center">
                          {char.avatar ? (
                            <img
                              src={char.avatar}
                              alt={`${char.name} dark`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover grayscale contrast-125 brightness-90"
                            />
                          ) : (
                            <span className="text-2xl">🥀</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-fuchsia-300">
                            Nhân Cách Thứ Hai · 00:00
                          </div>
                          <div className="font-display font-extrabold text-sm sm:text-base text-white leading-snug line-clamp-2">
                            {darkTitle}
                          </div>
                        </div>
                      </div>

                      <blockquote className="my-3 px-3 py-2.5 rounded-2xl bg-black/40 border border-fuchsia-500/35 text-xs italic text-rose-200 leading-relaxed">
                        {darkQuote}
                      </blockquote>

                      <div className="space-y-2">
                        <p className="text-xs text-purple-100/90 leading-relaxed line-clamp-5">
                          {darkLore}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setDarkTitleDraft(customDark?.title || darkTitle);
                            setDarkQuoteDraft(customDark?.quote || darkQuote);
                            setDarkLoreDraft(customDark?.lore || darkLore);
                            setEditingDarkLore((prev) => !prev);
                          }}
                          className="text-[11px] font-bold text-fuchsia-300 hover:text-fuchsia-200 underline underline-offset-2 cursor-pointer"
                        >
                          {editingDarkLore ? 'Đóng chỉnh sửa Dark Lore' : '✏️ Viết / Chỉnh sửa Dark Lore ngay'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {editingDarkLore && (
                  <div className="mx-4 mt-3 p-3 rounded-2xl bg-[#1b0829] text-purple-100 border border-fuchsia-500/45 space-y-2">
                    <div className="text-[11px] font-extrabold text-fuchsia-300">
                      🌙 Chỉnh sửa Nhân Cách Thứ Hai ({char.name})
                    </div>
                    <input
                      type="text"
                      value={darkTitleDraft}
                      onChange={(e) => setDarkTitleDraft(e.target.value)}
                      placeholder="Danh hiệu hắc hóa..."
                      className="w-full h-8 px-2.5 rounded-lg bg-black/45 border border-purple-500/40 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={darkQuoteDraft}
                      onChange={(e) => setDarkQuoteDraft(e.target.value)}
                      placeholder="Câu thoại nửa đêm..."
                      className="w-full h-8 px-2.5 rounded-lg bg-black/45 border border-purple-500/40 text-xs text-white"
                    />
                    <textarea
                      rows={3}
                      value={darkLoreDraft}
                      onChange={(e) => setDarkLoreDraft(e.target.value)}
                      placeholder="Cốt truyện bí mật ẩn sau nụ cười..."
                      className="w-full p-2 rounded-lg bg-black/45 border border-purple-500/40 text-xs text-white resize-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingDarkLore(false)}
                        className="h-7 px-2.5 rounded-lg text-[11px] font-bold bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        Huỷ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateDreamNightState((prev) => ({
                            ...prev,
                            darkPersonas: {
                              ...prev.darkPersonas,
                              [char.id]: {
                                title: darkTitleDraft.trim() || undefined,
                                quote: darkQuoteDraft.trim() || undefined,
                                lore: darkLoreDraft.trim() || undefined,
                              },
                            },
                          }));
                          setEditingDarkLore(false);
                          pushToast(`🌙 Đã lưu Nhân Cách Thứ Hai cho ${char.name}!`, 'sparkle');
                        }}
                        className="h-7 px-3 rounded-lg text-[11px] font-extrabold bg-fuchsia-600 hover:bg-fuchsia-500 text-white cursor-pointer"
                      >
                        Lưu Dark Lore
                      </button>
                    </div>
                  </div>
                )}

                <div className="px-4 pt-3">
                  <button
                    type="button"
                    onClick={() => setDarkPersonaFlipped((prev) => !prev)}
                    className={`w-full h-9 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      darkPersonaFlipped
                        ? 'bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200'
                        : 'bg-[#250b36] text-fuchsia-100 border border-fuchsia-500/45 hover:bg-[#34114c]'
                    }`}
                  >
                    {darkPersonaFlipped ? (
                      <>
                        <Sun className="w-3.5 h-3.5" />
                        <span>Trở Về Mặt Ngọt Ngào</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-fuchsia-300" />
                        <span>Lật Thẻ Nhân Cách Thứ Hai (3D)</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            );
          })()}

          <div className="p-5 space-y-4">
            <div>
              <h1
                className={`font-display font-bold ${
                  (char.name || '').trim().length > 52
                    ? 'text-sm sm:text-base leading-snug'
                    : (char.name || '').trim().length > 28
                      ? 'text-base sm:text-lg leading-snug'
                      : 'text-xl sm:text-2xl leading-tight'
                }`}
              >
                {char.name}
              </h1>
              {(char.aliases || char.nickname) && (
                <div className="text-sm text-[var(--tbgm-muted)] mt-0.5">
                  {[char.aliases, char.nickname].filter(Boolean).join(' · ')}
                </div>
              )}
              {char.slogan && (
                <p className="mt-2 text-xs italic text-[var(--tbgm-muted)]">“{char.slogan}”</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs border-y border-[var(--tbgm-border)] py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-[var(--tbgm-muted)]">Độ ngọt</span>
              </div>
              <span className="inline-flex items-center gap-0.5 shrink-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < char.sweetness
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-rose-200 dark:text-rose-900'
                    }`}
                  />
                ))}
              </span>
            </div>

            {(() => {
              const cat = char.pastryCategoryId
                ? pastryCategories.find((c) => c.id === char.pastryCategoryId) || null
                : null;
              if (!cat) return null;
              return (
                <div className="space-y-1.5 border-b border-[var(--tbgm-border)] pb-3">
                  <div className="text-xs font-bold text-[var(--tbgm-text)]">Danh mục bánh ngọt</div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span>{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </div>
                  {Array.isArray(char.pastrySubTypes) && char.pastrySubTypes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {char.pastrySubTypes.map((st) => (
                        <span
                          key={st}
                          className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-rose-50/75 dark:bg-rose-950/35 text-[11px] font-semibold"
                        >
                          {st}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--tbgm-text)]">Tags</div>
              {char.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {char.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 text-[11px] font-bold text-[var(--tbgm-text)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-[var(--tbgm-muted)]">Chưa gắn tag</div>
              )}
            </div>

            {/* Primary Actions */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowIdeaPanel(true);
                  if (!generatedIdea && !ideaLoading) {
                    void handleGenerateCharacterIdeas('both');
                  }
                }}
                disabled={ideaLoading}
                className="w-full h-10 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60"
              >
                {ideaLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Gợi ý ý tưởng (Tính cách &amp; Lore)</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavoriteCharacter(char.id)}
                className="w-full h-10 rounded-full text-sm font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center justify-center gap-2 hover:border-rose-400 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    char.favorite ? 'fill-rose-500 text-rose-500' : 'text-rose-500'
                  }`}
                />
                <span>{char.favorite ? 'Đã yêu thích ♡' : 'Thêm vào Yêu thích'}</span>
              </button>

              {isAdmin && (
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--tbgm-border)]">
                  <button
                    type="button"
                    onClick={() => openCharacterEditor(char.id)}
                    className="h-9 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const copy = duplicateCharacter(char.id);
                      if (copy) openCharacterEditor(copy.id);
                    }}
                    className="h-9 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Nhân bản</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="h-9 rounded-2xl text-xs font-bold border border-rose-200 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT TABBED CONTENT */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bakery-card rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
            {visibleTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  tab === t.id
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="bakery-card rounded-3xl p-5 sm:p-6">
            {tab === 'profile' && (
              <div className="space-y-2">
                <h2 className="font-display font-bold text-xl mb-3">Hồ sơ cơ bản & Ngoại hình</h2>
                <InfoRow label="Tên thật" value={char.realName} />
                <InfoRow label="Ngày sinh / Cung hoàng đạo" value={[char.birthday, char.zodiac].filter(Boolean).join(' · ')} />
                <InfoRow label="Quốc tịch / Nơi sống" value={[char.nationality, char.residence].filter(Boolean).join(' · ')} />
                <InfoRow label="Chức vụ / Địa vị" value={[char.roleTitle, char.statusRank].filter(Boolean).join(' · ')} />
                <InfoRow label="Chiều cao & Dáng người" value={[char.appearance.height, char.appearance.bodyType].filter(Boolean).join(' · ')} />
                <InfoRow label="Tóc & Mắt" value={[char.appearance.hairStyle, char.appearance.hairColor, char.appearance.eyeColor].filter(Boolean).join(' · ')} />
                <InfoRow label="Đặc điểm khuôn mặt" value={char.appearance.faceFeatures} />
                <InfoRow label="Trang phục thường ngày" value={char.appearance.dailyOutfit} />
                <InfoRow label="Trang phục đặc biệt" value={char.appearance.specialOutfit} />
                <InfoRow label="Phụ kiện & Dấu hiệu nhận dạng" value={[char.appearance.accessories, char.appearance.identifyingMarks].filter(Boolean).join(' · ')} />
                <InfoRow label="Mùi hương & Phong cách" value={[char.appearance.scent, char.appearance.style].filter(Boolean).join(' · ')} />
              </div>
            )}

            {tab === 'personality' && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="font-display font-bold text-xl">Tính cách &amp; Giao tiếp</h2>
                  <button
                    type="button"
                    onClick={() => void handleGenerateCharacterIdeas('personality')}
                    disabled={ideaLoading}
                    className="h-8 px-3.5 rounded-full text-xs font-bold bg-rose-100/90 dark:bg-rose-950/70 text-[var(--tbgm-primary)] hover:bg-rose-200/80 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gợi ý ý tưởng Tính cách từ Tags</span>
                  </button>
                </div>
                <InfoRow label="Tính cách tổng quát" value={char.personality.summary} />
                <InfoRow label="Ưu điểm / Điểm mạnh" value={[char.personality.pros, char.personality.strengths].filter(Boolean).join('\n')} />
                <InfoRow label="Khuyết điểm / Điểm yếu" value={[char.personality.cons, char.personality.weaknesses].filter(Boolean).join('\n')} />
                <InfoRow label="Sở thích" value={char.personality.likes} />
                <InfoRow label="Điều ghét" value={char.personality.dislikes} />
                <InfoRow label="Thói quen & Nỗi sợ" value={[char.personality.habits, char.personality.fears].filter(Boolean).join('\n')} />
                <InfoRow label="Cách thể hiện tình cảm" value={char.personality.affectionStyle} />
                <InfoRow label="Đối xử với người dùng" value={char.personality.treatUser} />
                <InfoRow label="Cách nói chuyện & Giọng điệu" value={[char.speechStyle.speakingWay, char.speechStyle.tone].filter(Boolean).join(' · ')} />
                <InfoRow label="Đại từ xưng hô & Cách gọi người dùng" value={[char.speechStyle.pronouns, char.speechStyle.callUser].filter(Boolean).join(' · ')} />
                <InfoRow label="Câu cửa miệng" value={char.speechStyle.catchphrase} />
                {char.speechStyle.exampleDialogues.length > 0 && (
                  <div className="pt-3 space-y-2">
                    <div className="text-xs font-bold text-[var(--tbgm-muted)]">Ví dụ hội thoại</div>
                    {char.speechStyle.exampleDialogues.map((d) => (
                      <div key={d.id} className="p-3 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 text-sm space-y-1">
                        <div><strong>Người dùng:</strong> {d.userLine}</div>
                        <div><strong>{char.name}:</strong> {d.characterLine}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'backstory' && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="font-display font-bold text-xl">Câu chuyện phía sau</h2>
                  <button
                    type="button"
                    onClick={() => void handleGenerateCharacterIdeas('lore')}
                    disabled={ideaLoading}
                    className="h-8 px-3.5 rounded-full text-xs font-bold bg-rose-100/90 dark:bg-rose-950/70 text-[var(--tbgm-primary)] hover:bg-rose-200/80 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gợi ý ý tưởng Câu chuyện nhỏ (Lore) từ Tags</span>
                  </button>
                </div>
                <InfoRow label="Quá khứ" value={char.backstory.past} />
                <InfoRow label="Gia đình & Tuổi thơ" value={[char.backstory.family, char.backstory.childhood].filter(Boolean).join('\n')} />
                <InfoRow label="Những sự kiện quan trọng" value={char.backstory.keyEvents} />
                <InfoRow label="Bí mật" value={char.backstory.secrets} />
                <InfoRow label="Động lực & Mục tiêu" value={[char.backstory.motivation, char.backstory.goals].filter(Boolean).join('\n')} />
                <InfoRow label="Ước mơ & Nỗi ám ảnh" value={[char.backstory.dreams, char.backstory.obsessions].filter(Boolean).join('\n')} />
              </div>
            )}

            {tab === 'relationships' && (
              <div className="space-y-3">
                <h2 className="font-display font-bold text-xl">Mối quan hệ ({char.relationships.length})</h2>
                {char.relationships.length === 0 ? (
                  <p className="text-sm text-[var(--tbgm-muted)]">Chưa có mối quan hệ nào được thêm.</p>
                ) : (
                  char.relationships.map((r) => (
                    <div key={r.id} className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20">
                      <div className="font-bold text-sm">
                        {r.name} · <span className="text-[var(--tbgm-primary)]">{r.relation}</span> ({r.closeness})
                      </div>
                      {r.description && <p className="text-xs text-[var(--tbgm-muted)] mt-1">{r.description}</p>}
                      {r.history && <p className="text-xs text-[var(--tbgm-muted)] mt-1">Lịch sử: {r.history}</p>}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'world' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <h2 className="font-display font-bold text-xl mb-3">
                    {char.charMode === 'open_world'
                      ? 'Open World — Bối Cảnh, Cơ Chế & Dàn NPC'
                      : 'Thế giới & World Building'}
                  </h2>
                  <InfoRow label="Tên thế giới" value={char.world || char.worldBuilding.worldName} />
                  {char.openWorldData?.worldScale && (
                    <InfoRow label="Quy mô thế giới" value={char.openWorldData.worldScale} />
                  )}
                  {char.openWorldData?.startingLocation && (
                    <InfoRow label="Điểm khởi đầu" value={char.openWorldData.startingLocation} />
                  )}
                  <InfoRow label="Thời đại & Địa điểm" value={[char.worldBuilding.era, char.worldBuilding.location].filter(Boolean).join(' · ')} />
                  <InfoRow label="Địa danh nổi tiếng" value={char.worldBuilding.landmarks} />
                  <InfoRow label="Xã hội & Văn hóa" value={[char.worldBuilding.socialSystem, char.worldBuilding.culture].filter(Boolean).join('\n')} />
                  <InfoRow label="Chủng tộc & Sinh vật" value={char.worldBuilding.races} />
                  <InfoRow label="Ma thuật & Công nghệ" value={[char.worldBuilding.magic, char.worldBuilding.technology].filter(Boolean).join('\n')} />
                  <InfoRow label="Quy luật thế giới" value={char.worldBuilding.worldRules} />
                  <InfoRow label="Các phe phái & Lịch sử" value={[char.worldBuilding.factions, char.worldBuilding.history].filter(Boolean).join('\n')} />
                  {char.openWorldData?.narratorStyle && (
                    <InfoRow label="Phong cách dẫn truyện (GM/Narrator)" value={char.openWorldData.narratorStyle} />
                  )}
                  {char.openWorldData?.mechanics && (
                    <InfoRow label="Cơ chế hệ thống & Chỉ số" value={char.openWorldData.mechanics} />
                  )}
                  {char.openWorldData?.questSystem && (
                    <InfoRow label="Hệ thống nhiệm vụ & Sự kiện" value={char.openWorldData.questSystem} />
                  )}
                  {char.openWorldData?.statusBarTemplate && (
                    <InfoRow label="Mẫu bảng trạng thái" value={char.openWorldData.statusBarTemplate} />
                  )}
                </div>

                {char.openWorldData?.npcListPrompt?.trim() && (
                  <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-lg">
                        Prompt Danh Sách & Hệ Thống NPC
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(char.openWorldData?.npcListPrompt || '');
                          pushToast('Đã sao chép Prompt danh sách NPC! ♡', 'sparkle');
                        }}
                        className="h-7 px-3 rounded-full text-xs font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Sao chép
                      </button>
                    </div>
                    <pre className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 text-xs sm:text-sm whitespace-pre-wrap font-sans leading-relaxed max-h-96 overflow-y-auto">
                      {char.openWorldData.npcListPrompt}
                    </pre>
                  </div>
                )}

                {char.openWorldData?.npcs && char.openWorldData.npcs.length > 0 && (
                  <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2.5">
                    <h3 className="font-display font-bold text-lg">
                      Dàn NPC trong thế giới ({char.openWorldData.npcs.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {char.openWorldData.npcs.map((npc) => (
                        <div
                          key={npc.id}
                          className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 space-y-1 text-xs"
                        >
                          <div className="font-bold text-sm text-[var(--tbgm-text)]">
                            {npc.name || 'NPC chưa đặt tên'}
                            {npc.role && (
                              <span className="text-[var(--tbgm-primary)] font-semibold">
                                {' '}
                                · {npc.role}
                              </span>
                            )}
                          </div>
                          {(npc.faction || npc.genderAge) && (
                            <div className="text-[var(--tbgm-muted)]">
                              {[npc.faction, npc.genderAge].filter(Boolean).join(' · ')}
                            </div>
                          )}
                          {npc.appearance && (
                            <p className="text-[var(--tbgm-muted)]">
                              <strong>Ngoại hình:</strong> {npc.appearance}
                            </p>
                          )}
                          {npc.personality && (
                            <p className="text-[var(--tbgm-muted)]">
                              <strong>Tính cách:</strong> {npc.personality}
                            </p>
                          )}
                          {npc.relationToUser && (
                            <p className="text-[var(--tbgm-muted)]">
                              <strong>Quan hệ:</strong> {npc.relationToUser}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'prompt' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-xl">Linh Hồn Nhân Vật (Prompt đầy đủ)</h2>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    Sao chép toàn bộ
                  </button>
                </div>
                <pre className="p-4 rounded-2xl bg-rose-50/80 dark:bg-black/35 border border-[var(--tbgm-border)] text-xs sm:text-sm whitespace-pre-wrap font-mono-num leading-relaxed overflow-x-auto">
                  {fullPrompt}
                </pre>
              </div>
            )}

            {tab === 'greeting' && (
              <div className="space-y-3">
                <h2 className="font-display font-bold text-xl">Tin nhắn mở đầu ({char.greetings.length})</h2>
                {char.greetings.map((g) => (
                  <div key={g.id} className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/60 dark:bg-rose-950/30">
                    <div className="text-xs font-bold text-[var(--tbgm-primary)] mb-1">
                      {g.name} {g.isDefault ? '· Mặc định' : ''}
                    </div>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {g.content || 'Chưa có nội dung lời chào.'}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'rules' && (
              <div className="space-y-3">
                <h2 className="font-display font-bold text-xl">Quy tắc hành vi nhân vật</h2>
                <ul className="space-y-2 text-sm">
                  {char.rules.map((r, i) => (
                    <li key={i} className="p-3 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
                      {i + 1}. {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === 'notes' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-xl">Ghi chú riêng</h2>
                  {isAdmin && !editingNote && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuickNote(char.notes || '');
                        setEditingNote(true);
                      }}
                      className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer"
                    >
                      Chỉnh sửa ghi chú
                    </button>
                  )}
                </div>
                {editingNote && isAdmin ? (
                  <div className="space-y-2">
                    <textarea
                      rows={6}
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      placeholder="Ghi lại ý tưởng cốt truyện, plot twist hoặc điểm cần sửa..."
                      className="w-full p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingNote(false)}
                        className="px-4 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveQuickNote()}
                        className="px-4 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                      >
                        Lưu ghi chú
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--tbgm-muted)] whitespace-pre-wrap leading-relaxed">
                    {char.notes || 'Chưa có ghi chú riêng nào cho nhân vật này.'}
                  </p>
                )}
              </div>
            )}

            {tab === 'versions' && (
              <div className="space-y-3">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <History className="w-5 h-5 text-[var(--tbgm-primary)]" />
                  Lịch sử phiên bản ({char.versions.length})
                </h2>
                {char.versions.length === 0 ? (
                  <p className="text-sm text-[var(--tbgm-muted)]">
                    Mỗi lần Chủ Tiệm chỉnh sửa và lưu nhân vật, phiên bản cũ sẽ tự động được lưu tại đây để khôi phục khi cần.
                  </p>
                ) : (
                  char.versions.map((ver) => (
                    <div
                      key={ver.id}
                      className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-sm">Version {ver.versionNumber}</div>
                        <div className="text-xs text-[var(--tbgm-muted)]">
                          {formatDateTimeVi(ver.timestamp)} · {ver.summary}
                        </div>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => void restoreCharacterVersion(char.id, ver.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Khôi phục</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Chiếc bánh này sắp bị lấy khỏi kệ..."
        message={`Bạn có chắc chắn muốn xóa nhân vật "${char.name}" không?`}
        confirmLabel="Xóa"
        cancelLabel="Giữ lại"
        requireTwoStep
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          const ok = await deleteCharacter(char.id);
          if (ok) setRoute('vault');
        }}
      />

      {/* Character Web Share QR Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bakery-card rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl border border-[var(--tbgm-border)] text-center">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[var(--tbgm-primary)]" />
                <span>Mã QR Hồ Sơ {char.name}</span>
              </h3>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="w-8 h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {qrDataUrl ? (
              <div className="inline-block p-3 rounded-2xl bg-white border-2 border-rose-200 shadow-sm mx-auto">
                <img src={qrDataUrl} alt={`QR ${char.name}`} className="w-52 h-52 rounded-xl" />
              </div>
            ) : (
              <div className="py-10 text-xs text-[var(--tbgm-muted)]">Đang tạo mã QR...</div>
            )}

            <div className="p-2.5 rounded-xl bg-rose-50/80 dark:bg-black/35 border border-[var(--tbgm-border)] text-[11px] font-mono break-all select-all text-left">
              {buildCharacterWebShareUrl(char.id)}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyWebShareLink}
                className="h-10 px-3 rounded-full bakery-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Link Web</span>
              </button>
              {qrDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = qrDataUrl;
                    a.download = `${slugifyFilename(char.name)}-qr.png`;
                    a.click();
                    pushToast('Đã tải ảnh Mã QR! 📱', 'sparkle');
                  }}
                  className="h-10 px-3 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải Ảnh QR</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
