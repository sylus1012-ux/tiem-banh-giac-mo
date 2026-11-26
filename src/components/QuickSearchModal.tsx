import React, { useMemo, useState } from 'react';
import { FolderHeart, Search, Tags, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

export const QuickSearchModal: React.FC = () => {
  const {
    quickSearchOpen,
    setQuickSearchOpen,
    characters,
    tags,
    collections,
    isAdmin,
    openCharacterDetail,
    setVaultGenreFilter,
    setRoute,
  } = useBakery();

  const [query, setQuery] = useState('');

  const visibleChars = useMemo(
    () => (isAdmin ? characters : characters.filter((c) => c.visibility === 'public')),
    [characters, isAdmin]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        chars: visibleChars.slice(0, 5),
        matchedTags: tags.slice(0, 8),
        matchedCols: collections.slice(0, 3),
      };
    }
    return {
      chars: visibleChars
        .filter((c) =>
          [
            c.name,
            c.aliases,
            c.nickname,
            c.description,
            c.genre,
            c.occupation,
            c.world,
            c.personality.summary,
            ...c.tags,
          ]
            .join(' ')
            .toLowerCase()
            .includes(q)
        )
        .slice(0, 6),
      matchedTags: tags.filter((t) => t.name.toLowerCase().includes(q)).slice(0, 8),
      matchedCols: collections
        .filter((col) => col.name.toLowerCase().includes(q))
        .slice(0, 4),
    };
  }, [query, visibleChars, tags, collections]);

  if (!quickSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/45 backdrop-blur-xs"
      onClick={() => setQuickSearchOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-3xl bakery-card p-4 sm:p-5 border-2 border-rose-200 dark:border-rose-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--tbgm-border)]">
          <Search className="w-5 h-5 text-[var(--tbgm-primary)] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm một nhân vật trong mơ, tag, thể loại hoặc bộ sưu tập..."
            className="flex-1 bg-transparent text-sm sm:text-base focus:outline-none text-[var(--tbgm-text)]"
          />
          <button
            type="button"
            onClick={() => setQuickSearchOpen(false)}
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
            aria-label="Đóng tìm kiếm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 max-h-[60vh] overflow-y-auto space-y-4">
          {/* Characters */}
          <div>
            <div className="text-xs font-bold text-[var(--tbgm-muted)] mb-2">
              Nhân vật gợi ý ({results.chars.length})
            </div>
            {results.chars.length === 0 ? (
              <p className="text-xs text-[var(--tbgm-muted)] py-2">
                Không tìm thấy chiếc bánh phù hợp... thử một từ khóa khác nhé!
              </p>
            ) : (
              <div className="space-y-1.5">
                {results.chars.map((char) => (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      setQuickSearchOpen(false);
                      openCharacterDetail(char.id);
                    }}
                    className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-rose-100 dark:bg-rose-950 shrink-0 flex items-center justify-center">
                      {char.avatar ? (
                        <img
                          src={char.avatar}
                          alt={char.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-lg">{char.emoji || '🧁'}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-sm truncate">{char.name}</div>
                      <div className="text-xs text-[var(--tbgm-muted)] truncate">
                        {char.genre} · {char.tags.slice(0, 3).join(' · ')}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          {results.matchedTags.length > 0 && (
            <div>
              <div className="text-xs font-bold text-[var(--tbgm-muted)] mb-2 flex items-center gap-1.5">
                <Tags className="w-3.5 h-3.5" /> Thể loại & Tag gợi ý
              </div>
              <div className="flex flex-wrap gap-1.5">
                {results.matchedTags.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setVaultGenreFilter(t.name);
                      setQuickSearchOpen(false);
                      setRoute('vault');
                    }}
                    className="px-3 py-1 rounded-xl text-xs font-semibold border border-[var(--tbgm-border)] hover:border-rose-400 bg-white/70 dark:bg-black/20 cursor-pointer"
                  >
                    {t.icon} {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Collections */}
          {results.matchedCols.length > 0 && (
            <div>
              <div className="text-xs font-bold text-[var(--tbgm-muted)] mb-2 flex items-center gap-1.5">
                <FolderHeart className="w-3.5 h-3.5" /> Bộ sưu tập
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.matchedCols.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setQuickSearchOpen(false);
                      setRoute('collections');
                    }}
                    className="p-2.5 rounded-2xl border border-[var(--tbgm-border)] hover:border-rose-400 text-left text-xs font-bold cursor-pointer"
                  >
                    📦 {col.name} ({col.characterIds.length} bánh)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
