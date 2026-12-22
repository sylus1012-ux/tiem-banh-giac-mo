import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Edit3,
  ExternalLink,
  Heart,
  Link2,
  Lock,
  Save,
  Share2,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { Character, GgaiRoleLinks, ViewLayout } from '../types';
import { useBakery } from '../context/BakeryContext';
import { buildCharacterWebShareUrl } from '../utils/characterShareUtils';
import {
  generateHoverInstanceForCharacter,
  type CharacterHoverChoreography,
  type CharacterHoverFxMode,
} from '../data/characterHoverEffectsData';
import { resolveCharacterPastryCategory } from '../data/pastryCategoriesData';
import {
  formatDateVi,
  getVisibleGgaiSlotsForCharacter,
  sanitizeExternalHttpUrl,
} from '../utils/helpers';

interface CharacterCardProps {
  character: Character;
  layout?: ViewLayout;
  hoverMode?: CharacterHoverFxMode;
  onHoverEffectSample?: (label: string) => void;
  onRequestDelete?: (char: Character) => void;
}

export const CharacterCard: React.FC<CharacterCardProps> = React.memo(({
  character,
  layout = 'grid-lg',
  hoverMode = 'unlimited-random',
  onHoverEffectSample,
  onRequestDelete,
}) => {
  const {
    isAdmin,
    settings,
    pastryCategories,
    openCharacterDetail,
    openCharacterEditor,
    toggleFavoriteCharacter,
    duplicateCharacter,
    saveCharacter,
    pushToast,
  } = useBakery();

  const resolvedPastry = useMemo(
    () => resolveCharacterPastryCategory(character, pastryCategories),
    [character, pastryCategories]
  );

  const [imgFailed, setImgFailed] = useState(false);
  const [editingLinks, setEditingLinks] = useState(false);
  const [draftLinks, setDraftLinks] = useState<GgaiRoleLinks>({});
  const [hoverSeq, setHoverSeq] = useState(0);

  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const hoverInstance = useMemo(
    () => generateHoverInstanceForCharacter(character.id, hoverMode, hoverSeq),
    [character.id, hoverMode, hoverSeq]
  );

  const activeChoreography: CharacterHoverChoreography | 'off' =
    hoverMode === 'off' ? 'off' : hoverInstance.choreography;

  const hoverStyleVars = useMemo(() => {
    if (hoverMode === 'off') return undefined;
    return {
      '--tbgm-hfx-hue-a': String(hoverInstance.hueA),
      '--tbgm-hfx-hue-b': String(hoverInstance.hueB),
      '--tbgm-hfx-hue-c': String(hoverInstance.hueC),
      '--tbgm-hfx-angle': `${hoverInstance.sheenAngleDeg}deg`,
      '--tbgm-hfx-lift': `${hoverInstance.liftPx}px`,
      '--tbgm-hfx-scale': String(hoverInstance.scale),
      '--tbgm-hfx-rot': `${hoverInstance.rotDeg}deg`,
      '--tbgm-hfx-dur': `${hoverInstance.durationMs}ms`,
    } as React.CSSProperties;
  }, [hoverMode, hoverInstance]);

  const handleCardMouseEnter = useCallback(() => {
    if (hoverMode === 'off') return;
    if (hoverMode === 'unlimited-random') {
      const nextSeq = hoverSeq + 1;
      setHoverSeq(nextSeq);
      const preview = generateHoverInstanceForCharacter(character.id, hoverMode, nextSeq);
      onHoverEffectSample?.(`${preview.glyphA} ${preview.choreographyLabel}`);
    } else {
      onHoverEffectSample?.(`${hoverInstance.glyphA} ${hoverInstance.choreographyLabel}`);
    }
  }, [hoverMode, hoverSeq, character.id, hoverInstance, onHoverEffectSample]);

  const handleCardMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (hoverMode === 'off' || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const el = cardRef.current;
        if (!el) return;
        const normX = (clientX - rect.left) / rect.width - 0.5;
        const normY = (clientY - rect.top) / rect.height - 0.5;
        const maxTilt = hoverMode === 'tilt-3d' ? 8.5 : layout === 'list' ? 2.4 : 4.6;
        const rx = (-normY * maxTilt).toFixed(2);
        const ry = (normX * maxTilt).toFixed(2);
        const px = `${Math.round((normX + 0.5) * 100)}%`;
        const py = `${Math.round((normY + 0.5) * 100)}%`;
        el.style.setProperty('--tbgm-rx', `${rx}deg`);
        el.style.setProperty('--tbgm-ry', `${ry}deg`);
        el.style.setProperty('--tbgm-px', px);
        el.style.setProperty('--tbgm-py', py);
      });
    },
    [hoverMode, layout]
  );

  const handleCardMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--tbgm-rx', '0deg');
    el.style.setProperty('--tbgm-ry', '0deg');
    el.style.setProperty('--tbgm-px', '50%');
    el.style.setProperty('--tbgm-py', '40%');
  }, []);

  const renderHoverOverlay = () => {
    if (hoverMode === 'off') return null;
    return (
      <div aria-hidden="true" className="tbgm-char-hfx-overlay">
        <div className="tbgm-char-hfx-aurora" />
        <div className="tbgm-char-hfx-spotlight" />
        <div className="tbgm-char-hfx-sheen" />
        <span className="tbgm-char-hfx-glyph tbgm-char-hfx-glyph-a">{hoverInstance.glyphA}</span>
        <span className="tbgm-char-hfx-glyph tbgm-char-hfx-glyph-b">{hoverInstance.glyphB}</span>
        <span className="tbgm-char-hfx-glyph tbgm-char-hfx-glyph-c">{hoverInstance.glyphC}</span>
      </div>
    );
  };

  const visibleGgaiSlots = getVisibleGgaiSlotsForCharacter(character.tags);
  const configuredCount = visibleGgaiSlots.filter((slot) =>
    Boolean(sanitizeExternalHttpUrl(character.ggaiLinks?.[slot.key]))
  ).length;

  const openInlineLinkEditor = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraftLinks({
      bl: character.ggaiLinks?.bl || '',
      bg: character.ggaiLinks?.bg || '',
      gl: character.ggaiLinks?.gl || '',
      gb: character.ggaiLinks?.gb || '',
    });
    setEditingLinks(true);
  };

  const handleSaveInlineLinks = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const cleaned: GgaiRoleLinks = {
      ...(character.ggaiLinks || {}),
      bl: (draftLinks.bl || '').trim(),
      bg: (draftLinks.bg || '').trim(),
      gl: (draftLinks.gl || '').trim(),
      gb: (draftLinks.gb || '').trim(),
    };

    for (const slot of visibleGgaiSlots) {
      const val = cleaned[slot.key];
      if (val && !sanitizeExternalHttpUrl(val)) {
        pushToast(`Link ${slot.tag} chưa hợp lệ (cần dạng https://...).`, 'error');
        return;
      }
    }

    const ok = await saveCharacter(
      { ...character, ggaiLinks: cleaned },
      'Cập nhật link Chat Role GGAI'
    );
    if (ok) {
      setEditingLinks(false);
      pushToast('Đã lưu link Chat Role GGAI! ✨', 'sparkle');
    }
  };

  const handleCopyCardWebUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = buildCharacterWebShareUrl(character.id);
    void navigator.clipboard.writeText(url);
    pushToast(`Đã sao chép Link Web của "${character.name}"! 🔗`, 'sparkle');
  };

  const renderGgaiBox = (compactMode = false) => {
    if (editingLinks && isAdmin) {
      return (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`${
            compactMode ? 'mt-2 p-2' : 'mt-2.5 p-2.5'
          } rounded-2xl border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 space-y-2`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[var(--tbgm-primary)] inline-flex items-center gap-1">
              <Link2 className="w-3 h-3 shrink-0" />
              <span>Gắn Link GGAI ({configuredCount}/{visibleGgaiSlots.length})</span>
            </span>
          </div>
          <div className="space-y-1.5">
            {visibleGgaiSlots.map((slot) => {
              const rawVal = draftLinks[slot.key] || '';
              const safeUrl = sanitizeExternalHttpUrl(rawVal);
              const hasInvalid = Boolean(rawVal.trim()) && !safeUrl;
              return (
                <div key={slot.key} className="flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold w-10 shrink-0 inline-flex items-center gap-0.5 text-[var(--tbgm-text)]">
                    <span>{slot.emoji}</span>
                    <span>{slot.tag}</span>
                  </span>
                  <input
                    type="url"
                    value={rawVal}
                    onChange={(e) =>
                      setDraftLinks((prev) => ({
                        ...prev,
                        [slot.key]: e.target.value,
                      }))
                    }
                    placeholder={`Dán link GGAI ${slot.tag}...`}
                    className={`flex-1 min-w-0 h-7 px-2 rounded-lg border bg-white/95 dark:bg-black/40 text-[11px] focus:outline-none ${
                      hasInvalid
                        ? 'border-rose-500 focus:border-rose-600'
                        : 'border-[var(--tbgm-border)] focus:border-[var(--tbgm-primary)]'
                    }`}
                  />
                </div>
              );
            })}
            <div className="flex items-center justify-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingLinks(false);
                }}
                className="h-7 px-2.5 rounded-full text-[11px] font-bold border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Hủy</span>
              </button>
              <button
                type="button"
                onClick={(e) => void handleSaveInlineLinks(e)}
                className="h-7 px-2.5 rounded-full text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <Save className="w-3 h-3" />
                <span>Lưu</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`${
          compactMode ? 'mt-2 p-2' : 'mt-2.5 p-2.5'
        } rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/65 dark:bg-rose-950/25 space-y-1.5`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-[var(--tbgm-primary)] inline-flex items-center gap-1">
            <Link2 className="w-3 h-3 shrink-0" />
            <span>
              Chat Role GGAI ({configuredCount}/{visibleGgaiSlots.length})
            </span>
          </span>
          {isAdmin && (
            <button
              type="button"
              onClick={openInlineLinkEditor}
              className="text-[10px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-0.5 cursor-pointer"
              title="Gắn / sửa link GGAI"
            >
              <Edit3 className="w-2.5 h-2.5" />
              <span>{configuredCount > 0 ? 'Sửa link' : 'Gắn link'}</span>
            </button>
          )}
        </div>
        <div
          className={`grid ${
            visibleGgaiSlots.length === 1
              ? 'grid-cols-1'
              : visibleGgaiSlots.length === 2
                ? 'grid-cols-2'
                : visibleGgaiSlots.length === 4
                  ? 'grid-cols-2'
                  : 'grid-cols-3'
          } gap-1.5`}
        >
          {visibleGgaiSlots.map((slot) => {
            const safeUrl = sanitizeExternalHttpUrl(character.ggaiLinks?.[slot.key]);
            if (safeUrl) {
              return (
                <a
                  key={slot.key}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="h-7 px-2 rounded-xl border border-rose-300/80 dark:border-rose-700/70 bg-white/95 dark:bg-black/40 hover:border-[var(--tbgm-primary)] hover:bg-rose-100/70 dark:hover:bg-rose-950/60 text-[11px] font-extrabold text-[var(--tbgm-text)] inline-flex items-center justify-between gap-1 transition-colors"
                >
                  <span className="inline-flex items-center gap-1 truncate">
                    <span>{slot.emoji}</span>
                    <span>{slot.tag}</span>
                  </span>
                  <ExternalLink className="w-2.5 h-2.5 text-[var(--tbgm-primary)] shrink-0" />
                </a>
              );
            }
            return (
              <span
                key={slot.key}
                className="h-7 px-2 rounded-xl border border-dashed border-[var(--tbgm-border)] bg-white/45 dark:bg-black/20 text-[10px] font-semibold text-[var(--tbgm-muted)] inline-flex items-center justify-center gap-1 truncate"
              >
                <span>{slot.emoji}</span>
                <span>{slot.tag} · Trống</span>
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAvatar = (className: string) => {
    const resolvedPos =
      !character.avatarPosition || character.avatarPosition.trim().toLowerCase() === 'center'
        ? 'center top'
        : character.avatarPosition;
    const fitClass = character.avatarFit === 'contain' ? 'object-contain' : 'object-cover';

    if (character.avatar && !imgFailed) {
      return (
        <img
          src={character.avatar}
          alt={character.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{ objectPosition: resolvedPos }}
          className={`${className} ${fitClass}`}
        />
      );
    }
    return (
      <div
        className={`${className} bg-gradient-to-br from-rose-100 via-pink-50 to-amber-50 dark:from-rose-950 dark:via-purple-950 dark:to-pink-950 flex flex-col items-center justify-center`}
      >
        <span className="text-4xl">{character.emoji || '🧁'}</span>
        <span className="text-xs font-bold mt-1 text-[var(--tbgm-muted)] px-2 text-center truncate max-w-full">
          {character.name}
        </span>
      </div>
    );
  };

  const nameLen = (character.name || '').trim().length;
  const listTitleSizeClass =
    nameLen > 50
      ? 'text-xs sm:text-[13px] leading-snug line-clamp-2'
      : nameLen > 28
        ? 'text-sm leading-snug line-clamp-2'
        : 'text-base truncate';

  // List Layout
  if (layout === 'list') {
    return (
      <article
        ref={cardRef}
        data-hfx={activeChoreography}
        style={hoverStyleVars}
        onMouseEnter={handleCardMouseEnter}
        onMouseMove={handleCardMouseMove}
        onMouseLeave={handleCardMouseLeave}
        className="bakery-card char-feature-card tbgm-perf-grid-card tbgm-char-hfx-card rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 group"
      >
        {renderHoverOverlay()}
        <div
          onClick={() => openCharacterDetail(character.id)}
          className="relative z-[4] flex items-start sm:items-center gap-3.5 min-w-0 flex-1 cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[var(--tbgm-border)] shrink-0 transition-transform duration-300 group-hover:scale-105">
            {renderAvatar('w-full h-full')}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className={`font-display font-bold ${listTitleSizeClass}`} title={character.name}>
                {character.name}
              </h3>
              {character.isDemo && (
                <span className="text-[11px] font-bold tbgm-permanent-black">
                  · Demo
                </span>
              )}
              {character.visibility === 'private' && (
                <Lock className="w-3.5 h-3.5 text-[var(--tbgm-muted)]" />
              )}
            </div>
            <div className="text-xs text-[var(--tbgm-muted)] mt-1 flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-0.5 text-amber-500 shrink-0 font-mono-num">
                {Array.from({ length: character.sweetness }).map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                ))}
              </span>
              <span className="truncate">
                {character.status} · {formatDateVi(character.createdAt)}
              </span>
              {resolvedPastry.category && (
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--tbgm-text)] truncate max-w-[220px]">
                  <span>·</span>
                  <span>{resolvedPastry.category.emoji}</span>
                  <span className="truncate">{resolvedPastry.category.name}</span>
                  {resolvedPastry.subTypes[0] && (
                    <span className="text-[var(--tbgm-primary)] truncate">
                      ({resolvedPastry.subTypes[0]})
                    </span>
                  )}
                </span>
              )}
            </div>
            {character.tags.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                {character.tags.slice(0, 5).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 text-[10px] font-bold text-[var(--tbgm-text)]"
                  >
                    {tag}
                  </span>
                ))}
                {character.tags.length > 5 && (
                  <span className="px-1.5 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/60 dark:bg-black/25 text-[10px] font-bold text-[var(--tbgm-muted)]">
                    +{character.tags.length - 5}
                  </span>
                )}
              </div>
            )}
            <div className="max-w-md">{renderGgaiBox(true)}</div>
          </div>
        </div>

        <div className="relative z-[4] flex items-center justify-end gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openCharacterDetail(character.id)}
            className="h-8 px-3 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Mở hồ sơ</span>
          </button>
          <button
            type="button"
            onClick={handleCopyCardWebUrl}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:border-rose-400 cursor-pointer"
            title="Lấy Link Web nhân vật"
            aria-label="Lấy Link Web nhân vật"
          >
            <Share2 className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavoriteCharacter(character.id)}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:border-rose-400 cursor-pointer"
            aria-label="Yêu thích"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                character.favorite ? 'fill-rose-500 text-rose-500' : 'text-[var(--tbgm-muted)]'
              }`}
            />
          </button>
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => openCharacterEditor(character.id)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:border-rose-400 cursor-pointer"
                aria-label="Trang trí lại"
                title="Trang trí lại"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => duplicateCharacter(character.id)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center hover:border-rose-400 cursor-pointer"
                aria-label="Nướng bản sao"
                title="Nướng bản sao"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              {onRequestDelete && (
                <button
                  type="button"
                  onClick={() => onRequestDelete(character)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[var(--tbgm-border)] inline-flex items-center justify-center text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  aria-label="Lấy khỏi kệ"
                  title="Lấy khỏi kệ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </article>
    );
  }

  const isCompact = layout === 'grid-sm';
  const cardOverlayTitleSizeClass =
    nameLen > 52
      ? 'text-[10px] sm:text-[11px] leading-[1.22] line-clamp-2'
      : nameLen > 34
        ? 'text-[11px] sm:text-xs leading-[1.24] line-clamp-2'
        : nameLen > 20
          ? 'text-xs sm:text-sm leading-tight line-clamp-2'
          : 'text-base sm:text-lg leading-tight truncate';

  return (
    <article
      ref={cardRef}
      data-hfx={activeChoreography}
      style={hoverStyleVars}
      onMouseEnter={handleCardMouseEnter}
      onMouseMove={handleCardMouseMove}
      onMouseLeave={handleCardMouseLeave}
      className="bakery-card char-feature-card tbgm-perf-grid-card tbgm-char-hfx-card rounded-3xl overflow-hidden flex flex-col group"
    >
      {renderHoverOverlay()}
      {/* Top Avatar Showcase */}
      <div
        onClick={() => openCharacterDetail(character.id)}
        className="relative z-[4] w-full aspect-square overflow-hidden cursor-pointer"
      >
        {renderAvatar('w-full h-full transition-transform duration-300 group-hover:scale-105')}
        <div
          className={`tbgm-char-img-scrim absolute inset-x-0 bottom-0 h-14 sm:h-16 bg-gradient-to-t pointer-events-none ${
            settings.theme === 'dark'
              ? 'from-black/80 via-black/38 to-transparent'
              : 'from-white/88 via-white/45 to-transparent'
          }`}
        />
        <div
          className={`tbgm-char-img-caption absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 ${
            settings.theme === 'dark' ? 'tbgm-img-text-white' : 'tbgm-img-text-black'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h3
              className={`font-display font-bold ${cardOverlayTitleSizeClass}`}
              title={character.name}
            >
              {character.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavoriteCharacter(character.id);
            }}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-black/60 inline-flex items-center justify-center shadow-sm hover:scale-110 transition-transform shrink-0 cursor-pointer"
            aria-label={character.favorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                character.favorite ? 'fill-rose-500 text-rose-500' : 'text-rose-500'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className={`relative z-[4] ${isCompact ? 'p-3.5' : 'p-4'} flex-1 flex flex-col`}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-0.5 text-amber-500 shrink-0 font-mono-num">
            {Array.from({ length: character.sweetness }).map((_, i) => (
              <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
            ))}
          </span>
          {resolvedPastry.category && (
            <span
              className="text-[11px] font-semibold text-[var(--tbgm-muted)] truncate min-w-0"
              title={`${resolvedPastry.category.name}${
                resolvedPastry.subTypes.length > 0
                  ? ` · ${resolvedPastry.subTypes.join(', ')}`
                  : ''
              }`}
            >
              {resolvedPastry.category.emoji} {resolvedPastry.category.name}
              {resolvedPastry.subTypes[0] ? ` · ${resolvedPastry.subTypes[0]}` : ''}
            </span>
          )}
        </div>

        {/* Character Tags as compact boxes in place of the removed description */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {character.tags.length > 0 ? (
            <>
              {character.tags.slice(0, isCompact ? 4 : 6).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 text-[11px] font-bold text-[var(--tbgm-text)] leading-tight"
                >
                  {tag}
                </span>
              ))}
              {character.tags.length > (isCompact ? 4 : 6) && (
                <span className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/60 dark:bg-black/25 text-[11px] font-bold text-[var(--tbgm-muted)] leading-tight">
                  +{character.tags.length - (isCompact ? 4 : 6)}
                </span>
              )}
            </>
          ) : (
            <span className="px-2 py-0.5 rounded-lg border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/25 text-[11px] font-semibold text-[var(--tbgm-muted)]">
              {character.status}
            </span>
          )}
        </div>

        {/* Always-visible GGAI Direct Chat Role Links Frame (BL, BG, GL, + GB if tag GB exists) */}
        {renderGgaiBox(isCompact)}

        {/* Footer Actions */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openCharacterDetail(character.id)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer whitespace-nowrap"
            >
              Mở hồ sơ
            </button>
            <button
              type="button"
              onClick={handleCopyCardWebUrl}
              className="w-7 h-7 rounded-full border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/30 hover:border-rose-400 inline-flex items-center justify-center cursor-pointer shrink-0"
              title="Lấy Link Web nhân vật"
              aria-label="Lấy Link Web nhân vật"
            >
              <Share2 className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
            </button>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => openCharacterEditor(character.id)}
                className="w-7 h-7 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/60 inline-flex items-center justify-center cursor-pointer"
                title="Trang trí lại"
                aria-label="Chỉnh sửa nhân vật"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => duplicateCharacter(character.id)}
                className="w-7 h-7 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/60 inline-flex items-center justify-center cursor-pointer"
                title="Nướng bản sao"
                aria-label="Nhân bản nhân vật"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              {onRequestDelete && (
                <button
                  type="button"
                  onClick={() => onRequestDelete(character)}
                  className="w-7 h-7 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-600 inline-flex items-center justify-center cursor-pointer"
                  title="Lấy khỏi kệ"
                  aria-label="Xóa nhân vật"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
});

