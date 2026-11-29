import React, { useMemo, useState } from 'react';
import { Copy, Edit3, ExternalLink, Folder, Image as ImageIcon, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { runWithMagicOven } from '../components/MagicOvenLoader';
import type { CustomCharImage } from '../types';

export const CharacterImageVaultPage: React.FC = () => {
  const {
    characters,
    entertainment,
    isAdmin,
    pushToast,
    saveCustomCharImage,
    deleteCustomCharImage,
    setAdminModalOpen,
  } = useBakery();

  const customImages = entertainment.customCharacterImages || [];
  const [query, setQuery] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all');

  // Modal form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<CustomCharImage | null>(null);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [category, setCategory] = useState('Album Riêng');

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  // Extract unique character album names from custom images and characters
  const allAlbums = useMemo(() => {
    const set = new Set<string>();
    customImages.forEach((img) => {
      if (img.characterName && img.characterName.trim()) set.add(img.characterName.trim());
    });
    visibleChars.forEach((c) => {
      if (c.name && c.name.trim()) set.add(c.name.trim());
    });
    return Array.from(set).sort();
  }, [customImages, visibleChars]);

  const combinedImages = useMemo(() => {
    const list: Array<{
      id: string;
      url: string;
      title: string;
      charName: string;
      charId?: string;
      source: string;
      isCustom: boolean;
    }> = [];

    // 1. Character Avatars
    visibleChars.forEach((c) => {
      if (c.avatar && c.avatar.trim()) {
        list.push({
          id: `${c.id}-avatar`,
          url: c.avatar,
          title: `${c.name} - Ảnh đại diện`,
          charName: c.name,
          charId: c.id,
          source: 'Ảnh đại diện',
          isCustom: false,
        });
      }
    });

    // 2. Custom Admin-managed Character Album Images
    customImages.forEach((img) => {
      list.push({
        id: img.id,
        url: img.imageUrl,
        title: img.title,
        charName: img.characterName || 'Chung',
        source: img.category || 'Album Riêng',
        isCustom: true,
      });
    });

    return list;
  }, [visibleChars, customImages]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combinedImages.filter((img) => {
      if (selectedAlbum !== 'all' && img.charName !== selectedAlbum) return false;
      if (!q) return true;
      return (
        img.title.toLowerCase().includes(q) ||
        img.charName.toLowerCase().includes(q) ||
        img.source.toLowerCase().includes(q)
      );
    });
  }, [combinedImages, query, selectedAlbum]);

  const checkAdminGuard = () => {
    if (!isAdmin) {
      pushToast('Khách truy cập chỉ có quyền xem và sao chép. Chỉ Chủ Tiệm mới có quyền tải ảnh và tạo album.', 'error');
      setAdminModalOpen(true);
      return false;
    }
    return true;
  };

  const openCreateModal = (defaultAlbum?: string) => {
    if (!checkAdminGuard()) return;
    setEditingImage(null);
    setTitle('');
    setImageUrl('');
    setCharacterName(defaultAlbum && defaultAlbum !== 'all' ? defaultAlbum : '');
    setCategory('Album Riêng');
    setFormOpen(true);
  };

  const openEditModal = (img: { id: string; url: string; title: string; charName: string; source: string; isCustom: boolean }) => {
    if (!checkAdminGuard()) return;
    if (!img.isCustom) {
      pushToast('Ảnh đại diện nhân vật được quản lý trực tiếp trong trang Chỉnh Sửa Nhân Vật.', 'info');
      return;
    }
    const target = customImages.find((ci) => ci.id === img.id);
    if (!target) return;
    setEditingImage(target);
    setTitle(target.title);
    setImageUrl(target.imageUrl);
    setCharacterName(target.characterName);
    setCategory(target.category);
    setFormOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await runWithMagicOven(
        'Đang ủ phép xử lý ảnh cho Kho Ảnh Nhân Vật...',
        () =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(String(event.target?.result || ''));
            reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh này.'));
            reader.readAsDataURL(file);
          }),
        { minDurationMs: 600 }
      );
      if (res) {
        setImageUrl(res);
        if (!title.trim()) {
          setTitle(file.name.replace(/\.[^/.]+$/, ''));
        }
        pushToast('Đã tải ảnh từ máy thành công! 🌸', 'sparkle');
      }
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Không thể đọc tệp ảnh này.', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !imageUrl.trim()) return;

    const ok = saveCustomCharImage({
      id: editingImage ? editingImage.id : `custom-img-${Date.now()}`,
      title: title.trim(),
      imageUrl: imageUrl.trim(),
      characterName: characterName.trim() || 'Nhân vật chung',
      category: category.trim() || 'Album Riêng',
      updatedAt: Date.now(),
    });

    if (ok) setFormOpen(false);
  };

  const handleDelete = (id: string, isCustom: boolean) => {
    if (!checkAdminGuard()) return;
    if (!isCustom) {
      pushToast('Không thể xóa ảnh đại diện từ đây. Vui lòng chỉnh sửa nhân vật tương ứng.', 'error');
      return;
    }
    deleteCustomCharImage(id);
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    pushToast('Đã sao chép liên kết ảnh vào bộ nhớ tạm! 📋', 'sparkle');
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <ImageIcon className="w-6 h-6 text-[var(--tbgm-primary)]" />
            Album Ảnh Nhân Vật ({combinedImages.length})
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Kho lưu trữ và album ảnh riêng biệt của từng nhân vật, hỗ trợ tải ảnh trực tiếp từ thiết bị.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => openCreateModal(selectedAlbum)}
            className="h-11 px-5 rounded-2xl text-sm font-bold bakery-btn-primary flex items-center gap-2 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Tải Ảnh Lên Album
          </button>
        )}
      </div>

      {/* Album Folder Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedAlbum('all')}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
            selectedAlbum === 'all'
              ? 'bakery-btn-primary shadow-xs'
              : 'bakery-card hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--tbgm-muted)]'
          }`}
        >
          <Folder className="w-3.5 h-3.5" />
          Tất cả Album ({combinedImages.length})
        </button>
        {allAlbums.map((albumName) => {
          const count = combinedImages.filter((img) => img.charName === albumName).length;
          return (
            <button
              key={albumName}
              type="button"
              onClick={() => setSelectedAlbum(albumName)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                selectedAlbum === albumName
                  ? 'bakery-btn-primary shadow-xs'
                  : 'bakery-card hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[var(--tbgm-muted)]'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              {albumName} ({count})
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="bakery-card rounded-2xl p-3 flex items-center gap-2 flex-1 w-full">
          <Search className="w-4 h-4 text-[var(--tbgm-muted)] ml-1" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên ảnh hoặc tên nhân vật..."
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bakery-card rounded-3xl p-12 text-center space-y-3">
          <div className="text-4xl">📂</div>
          <h3 className="font-display font-bold text-lg">Album này chưa có bức ảnh nào</h3>
          <p className="text-sm text-[var(--tbgm-muted)]">Hãy tải ảnh từ máy lên để tạo bộ sưu tập riêng cho nhân vật nhé!</p>
          {isAdmin && (
            <button
              type="button"
              onClick={() => openCreateModal(selectedAlbum)}
              className="h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary inline-flex items-center gap-2 cursor-pointer mt-2"
            >
              <Upload className="w-4 h-4" /> Tải ảnh lên ngay
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((img) => (
            <div
              key={img.id}
              className="bakery-card rounded-3xl overflow-hidden border border-[var(--tbgm-border)] flex flex-col group shadow-xs hover:shadow-md transition-shadow"
            >
              <div
                className="aspect-square relative overflow-hidden bg-rose-50 dark:bg-rose-950/40"
              >
                <img
                  src={img.url}
                  alt={img.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-black/65 text-white tbgm-img-text-white backdrop-blur-xs truncate max-w-[85%] flex items-center gap-1">
                  📁 {img.charName}
                </span>
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[var(--tbgm-text)] truncate" title={img.title}>
                    {img.title}
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate block">{img.source}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyUrl(img.url)}
                    className="p-1.5 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950 text-[var(--tbgm-text)] cursor-pointer"
                    title="Sao chép link ảnh"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={img.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950 text-[var(--tbgm-text)] cursor-pointer"
                    title="Mở tab mới"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {isAdmin && img.isCustom && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(img)}
                        className="p-1.5 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-950 text-blue-600 dark:text-blue-400 cursor-pointer"
                        title="Chỉnh sửa"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(img.id, img.isCustom)}
                        className="p-1.5 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400 cursor-pointer"
                        title="Xóa vĩnh viễn"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload / Create / Edit Custom Image Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bakery-card rounded-3xl p-6 w-full max-w-lg space-y-5 shadow-xl border border-[var(--tbgm-border)] animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl flex items-center gap-2">
                <Upload className="w-5 h-5 text-[var(--tbgm-primary)]" />
                {editingImage ? 'Chỉnh Sửa Ảnh Trong Album' : 'Tải Ảnh Mới Lên Album Nhân Vật'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-2 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950 text-[var(--tbgm-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)] mb-1.5">
                  Tên Thư Mục / Album Nhân Vật *
                </label>
                <input
                  type="text"
                  required
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  placeholder="Ví dụ: Sylus, Mây Hồng, Sân Khấu..."
                  className="w-full h-11 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/40 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[var(--tbgm-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)] mb-1.5">
                  Tiêu đề bức ảnh *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Khoảnh khắc hoàng hôn..."
                  className="w-full h-11 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tbgm-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--tbgm-muted)] mb-1.5">
                  Chọn ảnh từ thiết bị hoặc dán URL
                </label>
                <div className="flex items-center gap-3">
                  <label className="h-11 px-4 rounded-2xl border border-dashed border-[var(--tbgm-primary)] bg-rose-50/60 dark:bg-rose-950/40 text-xs font-bold text-[var(--tbgm-primary)] flex items-center gap-2 cursor-pointer hover:bg-rose-100 transition-colors shrink-0">
                    <Upload className="w-4 h-4" />
                    Tải từ Album máy
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Hoặc dán URL ảnh https://..."
                    className="flex-1 h-11 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--tbgm-primary)]"
                  />
                </div>
              </div>

              {imageUrl.trim() && (
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[var(--tbgm-muted)]">Xem trước ảnh:</span>
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-[var(--tbgm-border)] bg-black/5">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="h-11 px-5 rounded-full text-sm font-bold bakery-btn-secondary cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="h-11 px-6 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer shadow-sm"
                >
                  {editingImage ? 'Lưu Thay Đổi' : 'Tải Lên Album'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
