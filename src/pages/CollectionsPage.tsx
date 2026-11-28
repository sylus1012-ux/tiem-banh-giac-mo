import React, { useMemo, useState } from 'react';
import { FolderHeart, GripVertical, Plus, Trash2, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { CharacterCard } from '../components/CharacterCard';
import type { CollectionItem } from '../types';

const BOX_COLORS = ['#ffd6e4', '#e6dcfa', '#ffe8d6', '#daf5e3', '#dcebff', '#fbd5dc'];

export const CollectionsPage: React.FC = () => {
  const {
    collections,
    characters,
    isAdmin,
    saveCollection,
    deleteCollection,
    assignCharacterToCollection,
  } = useBakery();

  const [selectedColId, setSelectedColId] = useState<string | null>(
    collections[0]?.id || null
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(BOX_COLORS[0]);
  const [dragCharId, setDragCharId] = useState<string | null>(null);

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const activeCol = collections.find((c) => c.id === selectedColId) || collections[0] || null;
  const colChars = useMemo(() => {
    if (!activeCol) return [];
    return visibleChars.filter((c) => activeCol.characterIds.includes(c.id));
  }, [activeCol, visibleChars]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: CollectionItem = {
      id: `col-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Hộp bánh ký ức ngọt ngào.',
      cover: '',
      color,
      characterIds: [],
      createdAt: Date.now(),
    };
    if (saveCollection(item)) {
      setSelectedColId(item.id);
      setName('');
      setDescription('');
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <FolderHeart className="w-6 h-6 text-[var(--tbgm-primary)]" />
            Hộp Bánh Ký Ức (Bộ Sưu Tập)
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Phân loại nhân vật thành từng hộp bánh xinh xắn. Chủ Tiệm có thể kéo thả hoặc chọn nhân vật vào hộp!
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo hộp bánh mới</span>
          </button>
        )}
      </div>

      {/* Collection Cards Row (Drop targets for Drag & Drop!) */}
      {collections.length === 0 ? (
        <div className="bakery-card rounded-3xl p-10 text-center space-y-3 border border-[var(--tbgm-border)]">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-rose-950/40 text-[var(--tbgm-primary)] mx-auto">
            <FolderHeart className="w-6 h-6" />
          </div>
          <div className="font-display font-bold text-lg">Chưa có hộp bánh bộ sưu tập nào</div>
          <p className="text-sm text-[var(--tbgm-muted)] max-w-md mx-auto">
            {isAdmin
              ? 'Tất cả hộp bánh cũ đã được dọn sạch vĩnh viễn. Bạn có thể tạo hộp bánh mới bất cứ lúc nào ♡'
              : 'Chủ Tiệm chưa mở hộp bánh bộ sưu tập nào.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo hộp bánh mới</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((col) => {
            const active = activeCol?.id === col.id;
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  if (isAdmin) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (isAdmin && dragCharId) {
                    if (!col.characterIds.includes(dragCharId)) {
                      assignCharacterToCollection(dragCharId, col.id);
                    }
                    setDragCharId(null);
                  }
                }}
                onClick={() => setSelectedColId(col.id)}
                className={`rounded-3xl p-5 border-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--tbgm-primary)] shadow-md'
                    : 'border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
                style={{ backgroundColor: `${col.color}40` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display font-bold text-lg">{col.name}</h2>
                    <p className="text-xs text-[var(--tbgm-muted)] mt-1 line-clamp-2">
                      {col.description}
                    </p>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (selectedColId === col.id) {
                          setSelectedColId(null);
                        }
                        deleteCollection(col.id);
                      }}
                      className="p-1.5 text-rose-600 hover:bg-white/60 rounded-xl cursor-pointer"
                      aria-label={`Xóa bộ sưu tập ${col.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs font-bold">
                  <span className="font-mono-num text-[var(--tbgm-primary)]">
                    {col.characterIds.length} nhân vật
                  </span>
                  {isAdmin && (
                    <span className="text-[11px] text-[var(--tbgm-muted)]">
                      Kéo thả nhân vật vào đây
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Drag-and-Drop Shelf to organize characters */}
      {isAdmin && activeCol && visibleChars.length > 0 && (
        <div className="bakery-card rounded-3xl p-4 space-y-2.5">
          <div className="text-xs font-bold text-[var(--tbgm-muted)]">
            Kéo thả hoặc nhấn vào nhân vật để thêm / gỡ khỏi hộp “{activeCol.name}”:
          </div>
          <div className="flex flex-wrap gap-2">
            {visibleChars.map((c) => {
              const inBox = activeCol.characterIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  draggable
                  onDragStart={() => setDragCharId(c.id)}
                  onClick={() => assignCharacterToCollection(c.id, activeCol.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold border transition-all cursor-grab ${
                    inBox
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25'
                  }`}
                >
                  <GripVertical className="w-3.5 h-3.5 opacity-70" />
                  <span>
                    {c.emoji} {c.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Characters inside selected Collection */}
      {activeCol && (
        <section className="space-y-4">
          <h2 className="font-display font-bold text-xl">
            Nhân vật trong hộp “{activeCol.name}” ({colChars.length})
          </h2>
          {colChars.length === 0 ? (
            <div className="bakery-card rounded-3xl p-10 text-center text-sm text-[var(--tbgm-muted)]">
              Hộp bánh này vẫn đang trống. {isAdmin ? 'Nhấn hoặc kéo nhân vật ở thanh trên để xếp vào hộp nhé ♡' : ''}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {colChars.map((char) => (
                <CharacterCard key={char.id} character={char} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Create Collection Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">Tạo Hộp Bánh Bộ Sưu Tập</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Tên bộ sưu tập *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Villain, Nhân vật nam, OC..."
                className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Mô tả ngắn</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả chủ đề của hộp bánh..."
                className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5">Màu hộp bánh</label>
              <div className="flex items-center gap-2">
                {BOX_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                      color === c ? 'border-rose-600 scale-110' : 'border-white'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Chọn màu ${c}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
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
                Tạo bộ sưu tập
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
