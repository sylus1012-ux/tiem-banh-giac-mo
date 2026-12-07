import React from 'react';
import { createPortal } from 'react-dom';
import { Award, Backpack, Sparkles, Trash2, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { MILK_TEA_DRINKS_BY_ID } from '../../data/milkTeaData';
import { customMilkTeaToDataUrl } from '../../utils/customMilkTeaSvg';
import { MAGIC_ITEMS_BY_ID } from '../../data/magicItemsData';
import { isOpenableGiftBox } from '../../utils/giftBoxSystem';

interface EntertainmentBagModalProps {
  open: boolean;
  onClose: () => void;
  unopenedGiftBoxCount: number;
  onOpenGiftBox: (boxId: string) => void;
}

export const EntertainmentBagModal: React.FC<EntertainmentBagModalProps> = ({
  open,
  onClose,
  unopenedGiftBoxCount,
  onOpenGiftBox,
}) => {
  const { entertainment, updateEntertainment, pushToast } = useBakery();

  if (!open) return null;

  const visibleInventory = (entertainment.inventory || []).filter((it) => (it.quantity || 0) > 0);

  const handleDeleteSingleItem = (itemId: string, itemName: string) => {
    updateEntertainment((prev) => ({
      ...prev,
      inventory: (prev.inventory || []).filter((entry) => entry.id !== itemId),
    }));
    pushToast(`🗑️ Đã xoá vĩnh viễn "${itemName}" khỏi Túi Đồ!`, 'info');
  };

  const modalNode = (
    <div className="entertainment-feature-scope">
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50"
        onClick={onClose}
      >
        <div
          className="w-full max-w-2xl max-h-[86dvh] overflow-y-auto rounded-3xl bakery-card p-5 sm:p-6 border-2 border-rose-200 dark:border-rose-800 space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
        <div className="flex items-center justify-between pb-3 border-b border-[var(--tbgm-border)]">
          <h2 className="font-display font-bold text-xl flex items-center gap-2">
            <Backpack className="w-5 h-5 text-[var(--tbgm-primary)]" />
            Túi Vật Phẩm &amp; Huy Hiệu
          </h2>
          <button type="button" onClick={onClose} className="cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <div className="text-xs font-bold text-[var(--tbgm-muted)] mb-2 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" /> Huy hiệu đã mở khóa ({entertainment.badges.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {entertainment.badges.map((b) => (
              <span
                key={b}
                className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="text-xs font-bold text-[var(--tbgm-muted)]">
              Vật phẩm trong túi ({visibleInventory.length})
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {unopenedGiftBoxCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-[var(--tbgm-primary)] text-[11px] font-bold">
                  🎁 Có {unopenedGiftBoxCount} hộp quà mở nhận thưởng ngay!
                </span>
              )}
              {visibleInventory.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    updateEntertainment((prev) => ({
                      ...prev,
                      inventory: [],
                    }));
                    pushToast('🗑️ Đã xoá sạch toàn bộ vật phẩm trong Túi Đồ cho gọn nhẹ!', 'sparkle');
                  }}
                  className="px-3 py-1 rounded-full bg-rose-100 hover:bg-rose-200 border border-rose-300 text-xs font-extrabold tbgm-permanent-black text-black cursor-pointer"
                >
                  🗑️ Xoá Hết Vật Phẩm Trong Túi
                </button>
              )}
            </div>
          </div>
          {visibleInventory.length === 0 && (
            <div className="p-6 rounded-2xl border border-dashed border-[var(--tbgm-border)] text-center text-xs font-bold text-[var(--tbgm-muted)]">
              ✨ Túi đồ đang trống hoàn toàn (0 món) — siêu gọn nhẹ và không chiếm dung lượng!
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visibleInventory.map((it) => {
              const openable = it.quantity > 0 && isOpenableGiftBox(it);
              if (openable) {
                return (
                  <div
                    key={it.id}
                    className="p-3 rounded-2xl border-2 border-rose-300 dark:border-rose-700 bg-gradient-to-br from-rose-50/90 to-amber-50/80 dark:from-rose-950/40 dark:to-amber-950/30 hover:border-[var(--tbgm-primary)] transition-colors flex items-center gap-2.5 shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenGiftBox(it.id)}
                      className="min-w-0 flex-1 flex items-center gap-3 text-left cursor-pointer"
                    >
                      <span className="text-2xl shrink-0">{it.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate flex items-center gap-1.5">
                          <span className="truncate">{it.name}</span>
                          <span className="px-1.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[10px] font-mono-num leading-none shrink-0">
                            ×{it.quantity}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                          {it.rarity} · Bấm để mở xem &amp; nhận quà ngẫu nhiên
                        </div>
                        <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--tbgm-primary)] text-white text-[10px] font-bold">
                          <Sparkles className="w-3 h-3" />
                          <span>Mở Xem &amp; Nhận Quà 🎁</span>
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSingleItem(it.id, it.name)}
                      title={`Xoá ${it.name}`}
                      aria-label={`Xoá ${it.name}`}
                      className="p-1.5 rounded-xl bg-white/80 hover:bg-rose-100 border border-rose-200 text-rose-600 shrink-0 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              }
              const milkTeaDrink = MILK_TEA_DRINKS_BY_ID.get(it.id);
              const customMilkTea = (entertainment.customMilkTeas || []).find(
                (c) => c.id === it.id
              );
              const magicItem = MAGIC_ITEMS_BY_ID.get(it.id);
              const customImgSrc =
                milkTeaDrink?.image ||
                (customMilkTea
                  ? customMilkTeaToDataUrl(customMilkTea.design, `bag-${customMilkTea.id}`)
                  : null) ||
                magicItem?.image ||
                null;
              const customImgAlt =
                milkTeaDrink?.name || customMilkTea?.name || magicItem?.name || it.name;
              return (
                <div
                  key={it.id}
                  className="p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-black/25 flex items-center gap-3"
                >
                  {customImgSrc ? (
                    <img
                      src={customImgSrc}
                      alt={customImgAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 object-contain shrink-0 drop-shadow-xs"
                    />
                  ) : (
                    <span className="text-2xl">{it.emoji}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold truncate">
                      {it.name} ×{it.quantity}
                    </div>
                    <div className="text-[11px] text-[var(--tbgm-muted)] truncate">
                      {it.rarity} · {it.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSingleItem(it.id, it.name)}
                    title={`Xoá ${it.name}`}
                    aria-label={`Xoá ${it.name}`}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 shrink-0 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalNode, document.body)
    : modalNode;
};
