import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Tags, Trash2, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import type { TagItem } from '../types';

export const GenresTagsPage: React.FC = () => {
  const {
    tags,
    characters,
    isAdmin,
    saveTag,
    deleteTag,
    setVaultGenreFilter,
    setRoute,
  } = useBakery();

  const [query, setQuery] = useState('');
  const [editingTag, setEditingTag] = useState<TagItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🧁');
  const [color, setColor] = useState('#ffd6e4');
  const [isGenre, setIsGenre] = useState(true);

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((t) => t.name.toLowerCase().includes(q));
  }, [tags, query]);

  const openCreate = () => {
    setEditingTag(null);
    setName('');
    setIcon('🧁');
    setColor('#ffd6e4');
    setIsGenre(true);
    setFormOpen(true);
  };

  const openEdit = (t: TagItem) => {
    setEditingTag(t);
    setName(t.name);
    setIcon(t.icon);
    setColor(t.color);
    setIsGenre(Boolean(t.isGenre));
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ok = saveTag({
      id: editingTag ? editingTag.id : `tag-${Date.now()}`,
      name: name.trim(),
      icon: icon.trim() || '🧁',
      color,
      isGenre,
    });
    if (ok) setFormOpen(false);
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <Tags className="w-6 h-6 text-[var(--tbgm-primary)]" />
            Kệ Bánh Thể Loại & Kho Tags ({tags.length})
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Chọn bất kỳ thể loại hoặc tag nào để mở danh sách nhân vật tương ứng.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Tag / Thể Loại Mới</span>
          </button>
        )}
      </div>

      <div className="bakery-card rounded-2xl p-3 flex items-center gap-2">
        <Search className="w-4 h-4 text-[var(--tbgm-muted)] ml-1" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm kiếm thể loại hoặc tag..."
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
        {filtered.map((tag) => {
          const count = visibleChars.filter(
            (c) =>
              c.genre.toLowerCase() === tag.name.toLowerCase() ||
              c.tags.some((x) => x.toLowerCase() === tag.name.toLowerCase())
          ).length;

          return (
            <div
              key={tag.id}
              className="rounded-3xl p-4 border border-[var(--tbgm-border)] transition-transform duration-150 hover:-translate-y-0.5 flex flex-col justify-between"
              style={{ backgroundColor: `${tag.color}45` }}
            >
              <button
                type="button"
                onClick={() => {
                  setVaultGenreFilter(tag.name);
                  setRoute('vault');
                }}
                className="text-left w-full cursor-pointer"
              >
                <div className="text-2xl mb-1.5">{tag.icon}</div>
                <div className="font-display font-bold text-sm sm:text-base truncate">
                  {tag.name}
                </div>
                <div className="text-xs font-mono-num text-[var(--tbgm-muted)] mt-0.5">
                  {count} nhân vật · {tag.isGenre ? 'Thể loại' : 'Tag'}
                </div>
              </button>

              {isAdmin && (
                <div className="mt-3 pt-2 border-t border-black/5 dark:border-white/10 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(tag)}
                    className="p-1.5 rounded-xl hover:bg-white/60 dark:hover:bg-black/30 cursor-pointer"
                    aria-label={`Sửa tag ${tag.name}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTag(tag.id)}
                    className="p-1.5 rounded-xl text-rose-600 hover:bg-white/60 dark:hover:bg-black/30 cursor-pointer"
                    aria-label={`Xóa tag ${tag.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Admin Tag Create/Edit Modal */}
      {formOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">
                {editingTag ? 'Chỉnh sửa Tag' : 'Thêm Tag / Thể Loại Mới'}
              </h3>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Tên Tag / Thể loại *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Tsundere, Steampunk..."
                className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Icon (Emoji)</label>
                <input
                  type="text"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Màu pastel</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-10 p-1 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 cursor-pointer"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={isGenre}
                onChange={(e) => setIsGenre(e.target.checked)}
                className="accent-rose-500"
              />
              <span>Hiển thị trong danh sách Thể loại chính</span>
            </label>
            <div className="flex justify-end gap-2">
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
                Lưu Tag
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
