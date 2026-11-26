import React, { useState } from 'react';
import { Edit3, Globe2, Plus, Trash2, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import type { WorldItem } from '../types';

export const WorldsPage: React.FC = () => {
  const {
    worlds,
    characters,
    isAdmin,
    saveWorld,
    deleteWorld,
    openCharacterDetail,
  } = useBakery();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorldItem | null>(null);
  const [form, setForm] = useState<Omit<WorldItem, 'id' | 'createdAt'>>({
    name: '',
    image: '',
    description: '',
    era: '',
    lore: '',
    timeline: '',
    locations: '',
    factions: '',
    worldRules: '',
    magicSystem: '',
    technology: '',
    notes: '',
  });

  const openNew = () => {
    setEditing(null);
    setForm({
      name: '',
      image: '',
      description: '',
      era: '',
      lore: '',
      timeline: '',
      locations: '',
      factions: '',
      worldRules: '',
      magicSystem: '',
      technology: '',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (w: WorldItem) => {
    setEditing(w);
    setForm({
      name: w.name,
      image: w.image,
      description: w.description,
      era: w.era,
      lore: w.lore,
      timeline: w.timeline,
      locations: w.locations,
      factions: w.factions,
      worldRules: w.worldRules,
      magicSystem: w.magicSystem,
      technology: w.technology,
      notes: w.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const ok = saveWorld({
      ...form,
      id: editing ? editing.id : `world-${Date.now()}`,
      createdAt: editing ? editing.createdAt : Date.now(),
    });
    if (ok) setModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <Globe2 className="w-6 h-6 text-[var(--tbgm-primary)]" />
            Lò Nướng Thế Giới (World Building)
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Lưu trữ các bối cảnh thế giới dùng chung cho nhiều nhân vật cùng lúc.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Thế Giới Mới</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {worlds.map((w) => {
          const linkedChars = characters.filter(
            (c) =>
              (isAdmin || c.visibility === 'public') &&
              (c.worldId === w.id || c.world === w.name)
          );
          return (
            <article key={w.id} className="bakery-card rounded-3xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--tbgm-primary)]">
                    🌍 {w.era || 'Thế giới giả tưởng'}
                  </div>
                  <h2 className="font-display font-bold text-xl mt-0.5">{w.name}</h2>
                </div>
                {isAdmin && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(w)}
                      className="p-2 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                      aria-label={`Sửa thế giới ${w.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWorld(w.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                      aria-label={`Xóa thế giới ${w.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-[var(--tbgm-muted)] leading-relaxed">{w.description}</p>

              <div className="space-y-2 text-xs text-[var(--tbgm-muted)] border-t border-[var(--tbgm-border)] pt-3">
                {w.lore && (
                  <div>
                    <strong className="text-[var(--tbgm-text)]">Lore:</strong> {w.lore}
                  </div>
                )}
                {w.locations && (
                  <div>
                    <strong className="text-[var(--tbgm-text)]">Địa danh:</strong> {w.locations}
                  </div>
                )}
                {w.magicSystem && (
                  <div>
                    <strong className="text-[var(--tbgm-text)]">Ma thuật:</strong> {w.magicSystem}
                  </div>
                )}
                {w.factions && (
                  <div>
                    <strong className="text-[var(--tbgm-text)]">Phe phái:</strong> {w.factions}
                  </div>
                )}
                {w.worldRules && (
                  <div>
                    <strong className="text-[var(--tbgm-text)]">Quy luật:</strong> {w.worldRules}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--tbgm-border)]">
                <div className="text-xs font-bold mb-2">
                  Nhân vật thuộc thế giới này ({linkedChars.length}):
                </div>
                {linkedChars.length === 0 ? (
                  <span className="text-xs text-[var(--tbgm-muted)]">Chưa có nhân vật liên kết.</span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {linkedChars.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => openCharacterDetail(c.id)}
                        className="px-3 py-1 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/50 border border-[var(--tbgm-border)] hover:border-rose-400 cursor-pointer"
                      >
                        {c.emoji} {c.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Admin World Modal */}
      {modalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[var(--tbgm-border)]">
              <h3 className="font-display font-bold text-lg">
                {editing ? 'Chỉnh sửa Thế Giới' : 'Nướng Thế Giới Mới'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Tên thế giới *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Thời đại</label>
                <input
                  type="text"
                  value={form.era}
                  onChange={(e) => setForm({ ...form, era: e.target.value })}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Mô tả tổng quan</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Lore & Lịch sử</label>
              <textarea
                rows={3}
                value={form.lore}
                onChange={(e) => setForm({ ...form, lore: e.target.value })}
                className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Địa điểm / Địa danh</label>
                <input
                  type="text"
                  value={form.locations}
                  onChange={(e) => setForm({ ...form, locations: e.target.value })}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Các phe phái</label>
                <input
                  type="text"
                  value={form.factions}
                  onChange={(e) => setForm({ ...form, factions: e.target.value })}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Hệ thống Ma thuật</label>
                <input
                  type="text"
                  value={form.magicSystem}
                  onChange={(e) => setForm({ ...form, magicSystem: e.target.value })}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Công nghệ</label>
                <input
                  type="text"
                  value={form.technology}
                  onChange={(e) => setForm({ ...form, technology: e.target.value })}
                  className="w-full h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Quy luật thế giới</label>
              <textarea
                rows={2}
                value={form.worldRules}
                onChange={(e) => setForm({ ...form, worldRules: e.target.value })}
                className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
              >
                Lưu Thế Giới
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
