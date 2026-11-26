import React, { useMemo, useState } from 'react';
import { Copy, Edit3, Folder, Lock, Plus, Search, Sparkles, Terminal, Trash2, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import type { PromptItem } from '../types';
import { sortCategoryPromptsLocked } from '../utils/promptOrder';

export const PromptVaultPage: React.FC = () => {
  const {
    entertainment,
    isAdmin,
    savePromptItem,
    deletePromptItem,
    incrementPromptUseCount,
    renamePromptFolder,
    pushToast,
    setAdminModalOpen,
  } = useBakery();
  const prompts = entertainment.prompts || [];

  const [activeCategory, setActiveCategory] = useState<'all' | 'important' | 'entertainment'>('all');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptItem | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'important' | 'entertainment'>('important');
  const [folderName, setFolderName] = useState('Prompt Lệnh Quan Trọng');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');

  // Folder rename state
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [newFolderNameInput, setNewFolderNameInput] = useState('');

  const { importantPrompts, entertainmentPrompts } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (p: PromptItem) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.folderName.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    };
    const importantLocked = sortCategoryPromptsLocked(
      prompts.filter((p) => p.category === 'important')
    );
    const entertainmentLocked = sortCategoryPromptsLocked(
      prompts.filter((p) => p.category === 'entertainment')
    );
    return {
      importantPrompts: importantLocked.filter(matches),
      entertainmentPrompts: entertainmentLocked.filter(matches),
    };
  }, [prompts, activeCategory, query]);

  const checkAdminGuard = () => {
    if (!isAdmin) {
      pushToast('Khách truy cập chỉ có quyền xem và sao chép. Chỉ Chủ Tiệm mới có quyền quản lý kho lệnh.', 'error');
      setAdminModalOpen(true);
      return false;
    }
    return true;
  };

  const openCreate = (defaultCat: 'important' | 'entertainment' = 'important') => {
    if (!checkAdminGuard()) return;
    setEditingPrompt(null);
    setTitle('');
    setCategory(defaultCat);
    setFolderName(defaultCat === 'important' ? 'Prompt Lệnh Quan Trọng' : 'Prompt Lệnh Giải Trí');
    setContent('');
    setDescription('');
    setFormOpen(true);
  };

  const openEdit = (p: PromptItem) => {
    if (!checkAdminGuard()) return;
    setEditingPrompt(p);
    setTitle(p.title);
    setCategory(p.category);
    setFolderName(p.folderName);
    setContent(p.content);
    setDescription(p.description || '');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !content.trim()) return;

    const ok = savePromptItem({
      id: editingPrompt ? editingPrompt.id : `prompt-${Date.now()}`,
      title: title.trim(),
      category,
      folderName: folderName.trim() || (category === 'important' ? 'Prompt Lệnh Quan Trọng' : 'Prompt Lệnh Giải Trí'),
      content: content.trim(),
      description: description.trim(),
      createdAt: editingPrompt?.createdAt ?? Date.now(),
      orderIndex: editingPrompt?.orderIndex,
      useCount: editingPrompt?.useCount ?? 0,
      updatedAt: Date.now(),
    });
    if (ok) setFormOpen(false);
  };

  const quickCopyPrompt = (p: PromptItem) => {
    navigator.clipboard.writeText(p.content);
    const nextCount = (p.useCount || 0) + 1;
    incrementPromptUseCount(p.id);
    pushToast(`⚡ Đã Quick Copy "${p.title}"! (Đã dùng: ${nextCount} lần) 📋`, 'sparkle');
  };

  const handleRenameFolderSubmit = (
    cat: 'important' | 'entertainment',
    oldName: string
  ) => {
    if (!isAdmin) {
      pushToast('Chỉ Chủ Tiệm mới có quyền đổi tên thư mục lệnh.', 'error');
      return;
    }
    const cleanNew = newFolderNameInput.trim();
    if (!cleanNew) {
      setRenamingFolder(null);
      return;
    }
    renamePromptFolder(cat, oldName, cleanNew);
    setRenamingFolder(null);
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <Terminal className="w-6 h-6 text-[var(--tbgm-primary)]" />
            Kho Lưu Trữ Lệnh ({prompts.length})
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Hệ thống phân chia 2 thư mục độc lập: Prompt lệnh quan trọng và Prompt lệnh giải trí.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isAdmin && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs font-bold tbgm-permanent-black">
              <Lock className="w-3.5 h-3.5" />
              <span>Chế độ Khách (Chỉ xem)</span>
            </div>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => openCreate('important')}
              className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Lệnh Mới</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="bakery-card rounded-2xl p-3 flex items-center gap-2 flex-1 w-full">
          <Search className="w-4 h-4 text-[var(--tbgm-muted)] ml-1" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm nội dung prompt, tiêu đề, thư mục..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-white/70 dark:bg-black/30 p-1.5 rounded-2xl border border-[var(--tbgm-border)] w-full sm:w-auto overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              activeCategory === 'all' ? 'bg-[var(--tbgm-primary)] text-white' : 'hover:bg-white/50'
            }`}
          >
            Tất cả ({prompts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('important')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              activeCategory === 'important' ? 'bg-[var(--tbgm-primary)] text-white' : 'hover:bg-white/50'
            }`}
          >
            🛡️ Lệnh Quan Trọng ({prompts.filter((p) => p.category === 'important').length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('entertainment')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              activeCategory === 'entertainment' ? 'bg-[var(--tbgm-primary)] text-white' : 'hover:bg-white/50'
            }`}
          >
            🎮 Lệnh Giải Trí ({prompts.filter((p) => p.category === 'entertainment').length})
          </button>
        </div>
      </div>

      {/* FOLDER 1: PROMPT LỆNH QUAN TRỌNG */}
      {(activeCategory === 'all' || activeCategory === 'important') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--tbgm-border)]">
            <div className="flex items-center gap-2 flex-wrap">
              <Folder className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <h2 className="font-display font-bold text-lg sm:text-xl">
                📁 Thư mục: Prompt lệnh quan trọng ({importantPrompts.length})
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300/70 dark:border-amber-700/70 text-[10px] font-bold tbgm-permanent-black">
                <Lock className="w-2.5 h-2.5" />
                <span>Thứ tự cố định</span>
              </span>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                {renamingFolder === 'Prompt Lệnh Quan Trọng' ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={newFolderNameInput}
                      onChange={(e) => setNewFolderNameInput(e.target.value)}
                      placeholder="Tên thư mục mới..."
                      className="h-8 px-2.5 text-xs rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameFolderSubmit('important', 'Prompt Lệnh Quan Trọng')}
                      className="px-2.5 h-8 rounded-xl bg-amber-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenamingFolder(null)}
                      className="px-2 h-8 rounded-xl border border-[var(--tbgm-border)] text-xs cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingFolder('Prompt Lệnh Quan Trọng');
                      setNewFolderNameInput('Prompt Lệnh Quan Trọng');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] hover:bg-white/70 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Đổi tên thư mục</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openCreate('important')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Thêm Lệnh</span>
                </button>
              </div>
            )}
          </div>

          {importantPrompts.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center text-sm text-[var(--tbgm-muted)]">
              Chưa có lệnh quan trọng nào trong thư mục này.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {importantPrompts.map((p) => (
                <div
                  key={p.id}
                  className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] flex flex-col justify-between space-y-3 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 tbgm-permanent-black uppercase tracking-wide">
                          {p.folderName}
                        </span>
                        <h3 className="font-display font-bold text-base mt-1.5">{p.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 tbgm-permanent-black">
                          🔄 Dùng: {p.useCount || 0} lần
                        </span>
                        <button
                          type="button"
                          onClick={() => quickCopyPrompt(p)}
                          className="h-9 px-3.5 rounded-2xl bg-[var(--tbgm-primary)] text-white text-xs font-bold hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                          title="Sao chép nhanh lệnh"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Quick Copy</span>
                        </button>
                      </div>
                    </div>
                    {p.description && (
                      <p className="text-xs text-[var(--tbgm-muted)] mt-1">{p.description}</p>
                    )}
                    <div className="mt-3 p-3 rounded-2xl bg-white/80 dark:bg-black/35 border border-[var(--tbgm-border)] font-mono text-xs max-h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed text-[var(--tbgm-text)]">
                      {p.content}
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="pt-2 border-t border-[var(--tbgm-border)] flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold hover:bg-white/70 dark:hover:bg-black/40 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePromptItem(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* FOLDER 2: PROMPT LỆNH GIẢI TRÍ */}
      {(activeCategory === 'all' || activeCategory === 'entertainment') && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--tbgm-border)]">
            <div className="flex items-center gap-2 flex-wrap">
              <Folder className="w-5 h-5 text-pink-600 dark:text-pink-400" />
              <h2 className="font-display font-bold text-lg sm:text-xl">
                📁 Thư mục: Prompt lệnh giải trí ({entertainmentPrompts.length})
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-100/90 dark:bg-rose-950/60 border border-pink-300/70 dark:border-rose-700/70 text-[10px] font-bold tbgm-permanent-black">
                <Lock className="w-2.5 h-2.5" />
                <span>Thứ tự cố định</span>
              </span>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                {renamingFolder === 'Prompt Lệnh Giải Trí' ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={newFolderNameInput}
                      onChange={(e) => setNewFolderNameInput(e.target.value)}
                      placeholder="Tên thư mục mới..."
                      className="h-8 px-2.5 text-xs rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleRenameFolderSubmit('entertainment', 'Prompt Lệnh Giải Trí')}
                      className="px-2.5 h-8 rounded-xl bg-pink-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => setRenamingFolder(null)}
                      className="px-2 h-8 rounded-xl border border-[var(--tbgm-border)] text-xs cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingFolder('Prompt Lệnh Giải Trí');
                      setNewFolderNameInput('Prompt Lệnh Giải Trí');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] hover:bg-white/70 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Đổi tên thư mục</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openCreate('entertainment')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bakery-btn-primary cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Thêm Lệnh</span>
                </button>
              </div>
            )}
          </div>

          {entertainmentPrompts.length === 0 ? (
            <div className="bakery-card rounded-3xl p-8 text-center text-sm text-[var(--tbgm-muted)]">
              Chưa có lệnh giải trí nào trong thư mục này.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entertainmentPrompts.map((p) => (
                <div
                  key={p.id}
                  className="bakery-card rounded-3xl p-5 border border-[var(--tbgm-border)] flex flex-col justify-between space-y-3 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-pink-100 dark:bg-rose-950 tbgm-permanent-black uppercase tracking-wide">
                          {p.folderName}
                        </span>
                        <h3 className="font-display font-bold text-base mt-1.5">{p.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 tbgm-permanent-black">
                          🔄 Dùng: {p.useCount || 0} lần
                        </span>
                        <button
                          type="button"
                          onClick={() => quickCopyPrompt(p)}
                          className="h-9 px-3.5 rounded-2xl bg-[var(--tbgm-primary)] text-white text-xs font-bold hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                          title="Sao chép nhanh lệnh"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Quick Copy</span>
                        </button>
                      </div>
                    </div>
                    {p.description && (
                      <p className="text-xs text-[var(--tbgm-muted)] mt-1">{p.description}</p>
                    )}
                    <div className="mt-3 p-3 rounded-2xl bg-white/80 dark:bg-black/35 border border-[var(--tbgm-border)] font-mono text-xs max-h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed text-[var(--tbgm-text)]">
                      {p.content}
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="pt-2 border-t border-[var(--tbgm-border)] flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold hover:bg-white/70 dark:hover:bg-black/40 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePromptItem(p.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Admin Create/Edit Prompt Modal */}
      {formOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--tbgm-primary)]" />
                {editingPrompt ? 'Chỉnh sửa Prompt Lệnh' : 'Thêm Prompt Lệnh Mới'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Tiêu đề lệnh *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Định dạng mở đầu điện ảnh..."
                  className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Loại thư mục *</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const val = e.target.value as 'important' | 'entertainment';
                      setCategory(val);
                      setFolderName(val === 'important' ? 'Prompt Lệnh Quan Trọng' : 'Prompt Lệnh Giải Trí');
                    }}
                    aria-label="Loại thư mục"
                    className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm font-semibold"
                  >
                    <option value="important">🛡️ Prompt Lệnh Quan Trọng</option>
                    <option value="entertainment">🎮 Prompt Lệnh Giải Trí</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Tên thư mục hiển thị</label>
                  <input
                    type="text"
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Mô tả ngắn (tùy chọn)</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="VD: Dùng cho kịch bản mở đầu..."
                  className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Nội dung Prompt / Lệnh *</label>
                <textarea
                  required
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Nhập nội dung lệnh chi tiết..."
                  className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-mono leading-relaxed"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
              >
                Lưu Prompt Lệnh
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
