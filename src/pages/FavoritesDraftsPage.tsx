import React, { useMemo, useState } from 'react';
import { Edit3, FileEdit, Heart } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { CharacterCard } from '../components/CharacterCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { calculateCompletionPercent } from '../utils/helpers';
import type { Character } from '../types';

export const FavoritesDraftsPage: React.FC = () => {
  const {
    characters,
    isAdmin,
    openCharacterEditor,
    openCharacterDetail,
    deleteCharacter,
    setRoute,
  } = useBakery();

  const [tab, setTab] = useState<'favorites' | 'drafts'>('favorites');
  const [deletingChar, setDeletingChar] = useState<Character | null>(null);
  const activeTab = isAdmin ? tab : 'favorites';

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const favorites = useMemo(() => visibleChars.filter((c) => c.favorite), [visibleChars]);
  const drafts = useMemo(() => visibleChars.filter((c) => c.status === 'Bản nháp'), [visibleChars]);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">
            {activeTab === 'favorites' ? 'Những Chiếc Bánh Bạn Thương' : 'Tủ Bánh Bản Nháp'}
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            {activeTab === 'favorites'
              ? 'Khay trưng bày các nhân vật bạn đã gắn trái tim yêu thích.'
              : 'Các chiếc bánh đang nhào bột dở dang kèm phần trăm hoàn thiện.'}
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center p-1 rounded-2xl bakery-card">
            <button
              type="button"
              onClick={() => setTab('favorites')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'favorites' ? 'bg-[var(--tbgm-primary)] text-white' : 'text-[var(--tbgm-muted)]'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Bánh Yêu Thích ({favorites.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('drafts')}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'drafts' ? 'bg-[var(--tbgm-primary)] text-white' : 'text-[var(--tbgm-muted)]'
              }`}
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>Bản Nháp ({drafts.length})</span>
            </button>
          </div>
        )}
      </div>

      {activeTab === 'favorites' ? (
        favorites.length === 0 ? (
          <div className="bakery-card rounded-3xl p-12 text-center">
            <div className="text-4xl mb-2">♡</div>
            <h2 className="font-display font-bold text-xl">Trái tim vẫn còn trống...</h2>
            <p className="text-sm text-[var(--tbgm-muted)] mt-1">
              Thêm một nhân vật vào yêu thích để bắt đầu nhé ♡
            </p>
            <button
              type="button"
              onClick={() => setRoute('vault')}
              className="mt-4 h-10 px-5 rounded-full text-sm font-bold bakery-btn-primary cursor-pointer"
            >
              Ghé Kệ Bánh Nhân Vật
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {favorites.map((char) => (
              <CharacterCard
                key={char.id}
                character={char}
                onRequestDelete={(c) => setDeletingChar(c)}
              />
            ))}
          </div>
        )
      ) : drafts.length === 0 ? (
        <div className="bakery-card rounded-3xl p-12 text-center">
          <div className="text-4xl mb-2">🧁</div>
          <h2 className="font-display font-bold text-xl">Không có bản nháp nào đang dở dang!</h2>
          <p className="text-sm text-[var(--tbgm-muted)] mt-1">
            Mọi chiếc bánh trên kệ đều đã được nướng hoàn chỉnh.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drafts.map((char) => {
            const pct = calculateCompletionPercent(char);
            return (
              <div
                key={char.id}
                className="rounded-3xl p-5 border border-amber-200 dark:border-amber-800 bg-amber-50/75 dark:bg-amber-950/25 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-lg truncate">
                    {char.emoji} {char.name}
                  </div>
                  <div className="text-xs text-[var(--tbgm-muted)] mt-0.5 truncate">
                    {char.genre} · {char.description || 'Đang bổ sung mô tả...'}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-amber-200/70 dark:bg-amber-950 overflow-hidden">
                      <div
                        className="h-full bg-[var(--tbgm-primary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono-num font-bold">{pct}%</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => openCharacterEditor(char.id)}
                      className="px-4 py-2 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Nhào tiếp</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openCharacterDetail(char.id)}
                      className="px-4 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
                    >
                      Xem hồ sơ
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingChar)}
        title="Chiếc bánh này sắp bị lấy khỏi kệ..."
        message={`Bạn có chắc chắn muốn xóa nhân vật "${deletingChar?.name}" không?`}
        confirmLabel="Xóa"
        cancelLabel="Giữ lại"
        requireTwoStep
        onCancel={() => setDeletingChar(null)}
        onConfirm={() => {
          if (deletingChar) void deleteCharacter(deletingChar.id);
          setDeletingChar(null);
        }}
      />
    </div>
  );
};
