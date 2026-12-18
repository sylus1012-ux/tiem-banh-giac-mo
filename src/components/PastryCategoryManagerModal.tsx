import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChefHat,
  Edit3,
  FolderPlus,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  PASTRY_CATEGORY_COLOR_CHOICES,
  PASTRY_CATEGORY_EMOJI_CHOICES,
  sanitizeSubTypes,
} from '../data/pastryCategoriesData';
import type { Character, PastryCategoryItem } from '../types';

interface PastryCategoryManagerModalProps {
  open: boolean;
  initialTab?: 'categories' | 'assign';
  initialCategoryId?: string | null;
  onClose: () => void;
  onSelectCategoryForVault?: (categoryId: string) => void;
}

interface CategoryFormState {
  id: string;
  name: string;
  emoji: string;
  color: string;
  flavorTagline: string;
  description: string;
  subTypes: string[];
  order: number;
  createdAt: number;
  isPreset?: boolean;
}

const buildBlankForm = (order: number): CategoryFormState => ({
  id: '',
  name: '',
  emoji: '🍰',
  color: '#d93b68',
  flavorTagline: '',
  description: '',
  subTypes: [],
  order,
  createdAt: Date.now(),
});

export const PastryCategoryManagerModal: React.FC<PastryCategoryManagerModalProps> = ({
  open,
  initialTab = 'categories',
  initialCategoryId = null,
  onClose,
  onSelectCategoryForVault,
}) => {
  const {
    isAdmin,
    characters,
    pastryCategories,
    savePastryCategory,
    deletePastryCategory,
    movePastryCategory,
    assignCharactersToPastryCategory,
    pushToast,
  } = useBakery();

  const [activeTab, setActiveTab] = useState<'categories' | 'assign'>(initialTab);
  const [form, setForm] = useState<CategoryFormState>(() =>
    buildBlankForm(pastryCategories.length)
  );
  const [subTypeInput, setSubTypeInput] = useState('');
  const [deletingTarget, setDeletingTarget] = useState<PastryCategoryItem | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<string>('');

  // Batch assign tab states
  const [assignCatId, setAssignCatId] = useState<string>(
    initialCategoryId || pastryCategories[0]?.id || ''
  );
  const [assignSubTypes, setAssignSubTypes] = useState<string[]>([]);
  const [assignMode, setAssignMode] = useState<'replace' | 'add-subtypes'>('replace');
  const [charSearch, setCharSearch] = useState('');
  const [onlyUncategorized, setOnlyUncategorized] = useState(false);
  const [selectedCharIds, setSelectedCharIds] = useState<string[]>([]);
  const [assignBusy, setAssignBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    if (initialCategoryId && pastryCategories.some((c) => c.id === initialCategoryId)) {
      setAssignCatId(initialCategoryId);
    } else if (!assignCatId && pastryCategories[0]?.id) {
      setAssignCatId(pastryCategories[0].id);
    }
    setDeletingTarget(null);
    setReassignTargetId('');
  }, [open, initialTab, initialCategoryId, pastryCategories, assignCatId]);

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const countByCategory = useMemo(() => {
    const map = new Map<string, number>();
    let uncategorized = 0;
    for (const ch of visibleChars) {
      const catId = ch.pastryCategoryId?.trim();
      if (catId && pastryCategories.some((c) => c.id === catId)) {
        map.set(catId, (map.get(catId) || 0) + 1);
      } else {
        uncategorized += 1;
      }
    }
    return { map, uncategorized };
  }, [visibleChars, pastryCategories]);

  const categoryMap = useMemo(
    () => new Map(pastryCategories.map((c) => [c.id, c])),
    [pastryCategories]
  );

  const selectedAssignCategory = assignCatId ? categoryMap.get(assignCatId) || null : null;

  useEffect(() => {
    if (!selectedAssignCategory) {
      setAssignSubTypes([]);
      return;
    }
    setAssignSubTypes((prev) =>
      prev.filter((st) => selectedAssignCategory.subTypes.includes(st))
    );
  }, [selectedAssignCategory]);

  const filteredAssignChars = useMemo(() => {
    const q = charSearch.trim().toLowerCase();
    return visibleChars.filter((ch) => {
      if (onlyUncategorized) {
        const hasValid = Boolean(
          ch.pastryCategoryId && categoryMap.has(ch.pastryCategoryId)
        );
        if (hasValid) return false;
      }
      if (!q) return true;
      return [ch.name, ch.nickname, ch.genre, ch.occupation, ...ch.tags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [visibleChars, onlyUncategorized, charSearch, categoryMap]);

  if (!open) return null;

  const startEditCategory = (cat: PastryCategoryItem) => {
    setForm({
      id: cat.id,
      name: cat.name,
      emoji: cat.emoji,
      color: cat.color,
      flavorTagline: cat.flavorTagline,
      description: cat.description,
      subTypes: [...cat.subTypes],
      order: cat.order,
      createdAt: cat.createdAt,
      isPreset: cat.isPreset,
    });
    setSubTypeInput('');
  };

  const resetForm = () => {
    setForm(buildBlankForm(pastryCategories.length));
    setSubTypeInput('');
  };

  const handleAddSubType = () => {
    const clean = subTypeInput.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      subTypes: sanitizeSubTypes([...prev.subTypes, clean]),
    }));
    setSubTypeInput('');
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      pushToast('Vui lòng nhập tên danh mục bánh ngọt.', 'error');
      return;
    }
    const now = Date.now();
    const isEditing = Boolean(form.id);
    const id =
      form.id ||
      `pastry-cat-${now}-${Math.random().toString(36).slice(2, 6)}`;
    const ok = savePastryCategory({
      id,
      name: form.name.trim(),
      emoji: form.emoji.trim() || '🍰',
      color: form.color || '#d93b68',
      flavorTagline: form.flavorTagline.trim(),
      description: form.description.trim(),
      subTypes: sanitizeSubTypes(form.subTypes),
      order: isEditing ? form.order : pastryCategories.length,
      createdAt: isEditing ? form.createdAt : now,
      updatedAt: now,
      ...(form.isPreset ? { isPreset: true } : {}),
    });
    if (ok) {
      resetForm();
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingTarget) return;
    const ok = deletePastryCategory(
      deletingTarget.id,
      reassignTargetId || undefined
    );
    if (ok) {
      if (form.id === deletingTarget.id) {
        resetForm();
      }
      if (assignCatId === deletingTarget.id) {
        const nextCat = pastryCategories.find((c) => c.id !== deletingTarget.id);
        setAssignCatId(nextCat?.id || '');
      }
      setDeletingTarget(null);
      setReassignTargetId('');
    }
  };

  const toggleCharSelection = (charId: string) => {
    setSelectedCharIds((prev) =>
      prev.includes(charId) ? prev.filter((id) => id !== charId) : [...prev, charId]
    );
  };

  const selectAllFiltered = () => {
    setSelectedCharIds(filteredAssignChars.map((c) => c.id));
  };

  const handleApplyBatchAssign = async () => {
    if (selectedCharIds.length === 0) {
      pushToast('Hãy chọn ít nhất 1 nhân vật để phân loại.', 'error');
      return;
    }
    setAssignBusy(true);
    try {
      const ok = await assignCharactersToPastryCategory(
        selectedCharIds,
        assignCatId || undefined,
        assignCatId ? assignSubTypes : [],
        assignMode
      );
      if (ok) {
        setSelectedCharIds([]);
      }
    } finally {
      setAssignBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bakery-card rounded-3xl shadow-2xl overflow-hidden border border-[var(--tbgm-border)]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--tbgm-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[var(--tbgm-primary)] text-white flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg sm:text-xl truncate">
                Quản Lý Danh Mục Bánh Ngọt
              </h2>
              <p className="text-xs text-[var(--tbgm-muted)]">
                Tổ chức <span className="font-mono-num font-bold text-[var(--tbgm-text)]">{pastryCategories.length}</span> danh mục bánh &amp; dòng hương vị cho{' '}
                <span className="font-mono-num font-bold text-[var(--tbgm-text)]">{visibleChars.length}</span> nhân vật
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center p-1 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25">
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className={`h-8 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === 'categories'
                    ? 'bg-[var(--tbgm-primary)] text-white'
                    : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Danh mục &amp; Dòng bánh</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setActiveTab('assign')}
                  className={`h-8 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    activeTab === 'assign'
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span>Phân loại nhanh</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ quản lý danh mục bánh"
              className="w-9 h-9 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:border-[var(--tbgm-primary)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Delete Confirmation Banner */}
          {deletingTarget && (
            <div className="rounded-2xl border border-rose-300 dark:border-rose-700 bg-rose-50/90 dark:bg-rose-950/45 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-rose-800 dark:text-rose-200">
                    Xác nhận xóa danh mục “{deletingTarget.emoji} {deletingTarget.name}”
                  </div>
                  <p className="text-xs text-[var(--tbgm-muted)] mt-0.5">
                    Hiện có{' '}
                    <span className="font-mono-num font-bold">
                      {countByCategory.map.get(deletingTarget.id) || 0}
                    </span>{' '}
                    nhân vật thuộc danh mục này. Bạn muốn xử lý các nhân vật đó thế nào?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeletingTarget(null)}
                  className="text-xs font-bold text-[var(--tbgm-muted)] hover:underline cursor-pointer shrink-0"
                >
                  Hủy
                </button>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <select
                  value={reassignTargetId}
                  onChange={(e) => setReassignTargetId(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/35 text-xs font-semibold"
                >
                  <option value="">Đưa về “Chưa phân loại”</option>
                  {pastryCategories
                    .filter((c) => c.id !== deletingTarget.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        Chuyển sang {c.emoji} {c.name}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="h-10 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xác nhận xóa danh mục</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'categories' ? (
            <div
              className={`grid grid-cols-1 ${
                isAdmin ? 'lg:grid-cols-[1.15fr_0.95fr]' : ''
              } gap-5 items-start`}
            >
              {/* Directory List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)]">
                    Danh sách kệ bánh ({pastryCategories.length}) · Chưa phân loại:{' '}
                    <span className="font-mono-num text-[var(--tbgm-text)]">
                      {countByCategory.uncategorized}
                    </span>
                  </div>
                  {isAdmin && form.id && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs font-bold text-[var(--tbgm-primary)] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      + Tạo danh mục mới
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {pastryCategories.map((cat, idx) => {
                    const count = countByCategory.map.get(cat.id) || 0;
                    const isEditingThis = form.id === cat.id;
                    return (
                      <div
                        key={cat.id}
                        className={`rounded-2xl border p-3.5 transition-colors ${
                          isEditingThis
                            ? 'border-[var(--tbgm-primary)] bg-rose-50/60 dark:bg-rose-950/25'
                            : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl shrink-0 border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/35"
                              style={{ boxShadow: `inset 0 0 0 2px ${cat.color}33` }}
                            >
                              {cat.emoji}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: cat.color }}
                                />
                                <h3 className="font-display font-bold text-sm sm:text-base truncate">
                                  {cat.name}
                                </h3>
                                <span className="text-xs font-mono-num font-bold text-[var(--tbgm-muted)]">
                                  · {count} nhân vật
                                </span>
                              </div>
                              {cat.flavorTagline && (
                                <div className="text-[11px] font-semibold text-[var(--tbgm-primary)] mt-0.5">
                                  {cat.flavorTagline}
                                </div>
                              )}
                              {cat.description && (
                                <p className="text-xs text-[var(--tbgm-muted)] mt-1 leading-relaxed">
                                  {cat.description}
                                </p>
                              )}
                              {cat.subTypes.length > 0 && (
                                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                  {cat.subTypes.map((st) => (
                                    <span
                                      key={st}
                                      className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 text-[11px] font-semibold"
                                    >
                                      {st}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {onSelectCategoryForVault && (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectCategoryForVault(cat.id);
                                  onClose();
                                }}
                                className="h-8 px-2.5 rounded-xl border border-[var(--tbgm-border)] text-[11px] font-bold hover:border-[var(--tbgm-primary)] whitespace-nowrap cursor-pointer"
                                title="Lọc Kho Bánh theo danh mục này"
                              >
                                Xem kệ
                              </button>
                            )}
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => movePastryCategory(cat.id, -1)}
                                  className="w-8 h-8 rounded-xl border border-[var(--tbgm-border)] inline-flex items-center justify-center disabled:opacity-35 cursor-pointer"
                                  aria-label={`Đẩy ${cat.name} lên`}
                                  title="Đẩy lên"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === pastryCategories.length - 1}
                                  onClick={() => movePastryCategory(cat.id, 1)}
                                  className="w-8 h-8 rounded-xl border border-[var(--tbgm-border)] inline-flex items-center justify-center disabled:opacity-35 cursor-pointer"
                                  aria-label={`Đẩy ${cat.name} xuống`}
                                  title="Đẩy xuống"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startEditCategory(cat)}
                                  className="w-8 h-8 rounded-xl border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:border-[var(--tbgm-primary)] cursor-pointer"
                                  aria-label={`Sửa ${cat.name}`}
                                  title="Sửa danh mục"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeletingTarget(cat);
                                    setReassignTargetId('');
                                  }}
                                  className="w-8 h-8 rounded-xl border border-[var(--tbgm-border)] text-rose-600 inline-flex items-center justify-center hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                  aria-label={`Xóa ${cat.name}`}
                                  title="Xóa danh mục"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Create / Edit Form (Admin only) */}
              {isAdmin && (
                <form
                  onSubmit={handleSaveCategory}
                  className="rounded-3xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 p-4 sm:p-5 space-y-4 sticky top-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base flex items-center gap-1.5">
                      <FolderPlus className="w-4 h-4 text-[var(--tbgm-primary)]" />
                      <span>
                        {form.id ? 'Chỉnh sửa danh mục bánh' : 'Thêm danh mục bánh mới'}
                      </span>
                    </h3>
                    {form.id && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] cursor-pointer"
                      >
                        Hủy sửa
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Tên danh mục bánh <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="VD: Bánh Ngàn Lớp & Mille Crêpe"
                      className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">Biểu tượng bánh</label>
                      <div className="flex flex-wrap gap-1 mb-1.5">
                        {PASTRY_CATEGORY_EMOJI_CHOICES.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setForm({ ...form, emoji: em })}
                            className={`w-8 h-8 rounded-xl border text-base inline-flex items-center justify-center cursor-pointer ${
                              form.emoji === em
                                ? 'border-[var(--tbgm-primary)] bg-rose-100 dark:bg-rose-950/60'
                                : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/25'
                            }`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={form.emoji}
                        onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                        placeholder="Hoặc dán emoji bất kỳ"
                        className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">Màu sắc đại diện</label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {PASTRY_CATEGORY_COLOR_CHOICES.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setForm({ ...form, color: c })}
                            className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                              form.color.toLowerCase() === c.toLowerCase()
                                ? 'border-[var(--tbgm-text)] scale-110'
                                : 'border-white dark:border-black/40'
                            }`}
                            style={{ backgroundColor: c }}
                            aria-label={`Chọn màu ${c}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={form.color}
                          onChange={(e) => setForm({ ...form, color: e.target.value })}
                          className="w-9 h-9 rounded-xl border border-[var(--tbgm-border)] cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={form.color}
                          onChange={(e) => setForm({ ...form, color: e.target.value })}
                          className="flex-1 h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-mono-num"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Hương vị đặc trưng (Tagline ngắn)
                    </label>
                    <input
                      type="text"
                      value={form.flavorTagline}
                      onChange={(e) => setForm({ ...form, flavorTagline: e.target.value })}
                      placeholder="VD: Kem Matcha · Phô mai mềm · Bơ Pháp"
                      className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">Mô tả cách phân loại</label>
                    <textarea
                      rows={2}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Ghi chú kiểu nhân vật hoặc bầu không khí phù hợp với dòng bánh này..."
                      className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                    />
                  </div>

                  {/* Sub-types Builder */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold">
                      Dòng bánh / Vị chi tiết bên trong ({form.subTypes.length})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={subTypeInput}
                        onChange={(e) => setSubTypeInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSubType();
                          }
                        }}
                        placeholder="VD: Mille Crêpe Matcha..."
                        className="flex-1 h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs focus:outline-none focus:border-[var(--tbgm-primary)]"
                      />
                      <button
                        type="button"
                        onClick={handleAddSubType}
                        className="h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-bold inline-flex items-center gap-1 hover:border-[var(--tbgm-primary)] cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm vị</span>
                      </button>
                    </div>
                    {form.subTypes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {form.subTypes.map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                subTypes: prev.subTypes.filter((x) => x !== st),
                              }))
                            }
                            className="px-2.5 py-1 rounded-xl border border-[var(--tbgm-border)] bg-rose-50/75 dark:bg-rose-950/35 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:border-rose-400"
                            title="Bấm để gỡ vị bánh này"
                          >
                            <span>{st}</span>
                            <X className="w-3 h-3 text-rose-500" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-1 flex items-center justify-end gap-2">
                    {form.id && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="h-10 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
                      >
                        Làm mới
                      </button>
                    )}
                    <button
                      type="submit"
                      className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{form.id ? 'Cập nhật danh mục' : 'Lưu danh mục bánh'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* Batch Character Assignment Tab */
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      1. Chọn danh mục bánh đích
                    </label>
                    <select
                      value={assignCatId}
                      onChange={(e) => setAssignCatId(e.target.value)}
                      className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm font-semibold"
                    >
                      {pastryCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.emoji} {c.name} ({countByCategory.map.get(c.id) || 0})
                        </option>
                      ))}
                      <option value="">📦 Gỡ khỏi danh mục bánh (Chưa phân loại)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">
                      2. Cách áp dụng dòng bánh chi tiết
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAssignMode('replace')}
                        className={`h-10 px-3 rounded-2xl text-xs font-bold border cursor-pointer ${
                          assignMode === 'replace'
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                        }`}
                      >
                        Thay thế dòng bánh
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignMode('add-subtypes')}
                        className={`h-10 px-3 rounded-2xl text-xs font-bold border cursor-pointer ${
                          assignMode === 'add-subtypes'
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                        }`}
                      >
                        Gộp thêm vị mới
                      </button>
                    </div>
                  </div>
                </div>

                {selectedAssignCategory && selectedAssignCategory.subTypes.length > 0 && (
                  <div>
                    <div className="text-xs font-bold mb-1.5">
                      Chọn dòng bánh / vị chi tiết thuộc {selectedAssignCategory.emoji}{' '}
                      {selectedAssignCategory.name} (tùy chọn):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAssignCategory.subTypes.map((st) => {
                        const checked = assignSubTypes.includes(st);
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              setAssignSubTypes((prev) =>
                                prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st]
                              )
                            }
                            className={`h-8 px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1 cursor-pointer ${
                              checked
                                ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                                : 'border-[var(--tbgm-border)] bg-white dark:bg-black/30'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                            <span>{st}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Character Picker Filter Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                  <input
                    type="text"
                    value={charSearch}
                    onChange={(e) => setCharSearch(e.target.value)}
                    placeholder="Tìm nhân vật cần phân loại..."
                    className="w-full h-10 pl-9 pr-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/25 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setOnlyUncategorized((v) => !v)}
                    className={`h-10 px-3.5 rounded-2xl text-xs font-bold border cursor-pointer whitespace-nowrap ${
                      onlyUncategorized
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                        : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                    }`}
                  >
                    Chưa phân loại ({countByCategory.uncategorized})
                  </button>
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="h-10 px-3 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 cursor-pointer whitespace-nowrap"
                  >
                    Chọn hết ({filteredAssignChars.length})
                  </button>
                  {selectedCharIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCharIds([])}
                      className="h-10 px-3 rounded-2xl text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer whitespace-nowrap"
                    >
                      Bỏ chọn
                    </button>
                  )}
                </div>
              </div>

              {/* Character Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {filteredAssignChars.map((ch: Character) => {
                  const selected = selectedCharIds.includes(ch.id);
                  const currentCat = ch.pastryCategoryId
                    ? categoryMap.get(ch.pastryCategoryId) || null
                    : null;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => toggleCharSelection(ch.id)}
                      className={`text-left rounded-2xl border p-2.5 flex items-center gap-2.5 cursor-pointer transition-colors ${
                        selected
                          ? 'border-[var(--tbgm-primary)] bg-rose-50/85 dark:bg-rose-950/35'
                          : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-black/20 hover:border-rose-300'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-[var(--tbgm-border)] shrink-0 flex items-center justify-center bg-rose-50 dark:bg-black/30">
                        {ch.avatar ? (
                          <img
                            src={ch.avatar}
                            alt={ch.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>{ch.emoji || '🧁'}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs truncate">{ch.name}</div>
                        <div className="text-[11px] text-[var(--tbgm-muted)] truncate mt-0.5">
                          {currentCat
                            ? `${currentCat.emoji} ${currentCat.name}${
                                ch.pastrySubTypes && ch.pastrySubTypes.length > 0
                                  ? ` · ${ch.pastrySubTypes[0]}`
                                  : ''
                              }`
                            : 'Chưa phân loại bánh'}
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-[var(--tbgm-primary)] border-transparent text-white'
                            : 'border-[var(--tbgm-border)]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
                {filteredAssignChars.length === 0 && (
                  <div className="col-span-full text-center py-8 text-xs text-[var(--tbgm-muted)]">
                    Không có nhân vật nào phù hợp với bộ lọc hiện tại.
                  </div>
                )}
              </div>

              {/* Sticky Apply Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--tbgm-border)]">
                <div className="text-xs text-[var(--tbgm-muted)]">
                  Đã chọn{' '}
                  <strong className="font-mono-num text-[var(--tbgm-text)]">
                    {selectedCharIds.length}
                  </strong>{' '}
                  nhân vật
                </div>
                <button
                  type="button"
                  disabled={assignBusy || selectedCharIds.length === 0}
                  onClick={() => void handleApplyBatchAssign()}
                  className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {assignBusy
                      ? 'Đang lưu...'
                      : assignCatId
                        ? `Áp dụng cho ${selectedCharIds.length} nhân vật`
                        : `Gỡ danh mục khỏi ${selectedCharIds.length} nhân vật`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
