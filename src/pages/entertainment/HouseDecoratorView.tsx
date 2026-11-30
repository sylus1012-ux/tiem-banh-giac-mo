import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, RotateCw, Save, Sparkles, Trash2, X } from 'lucide-react';
import { useBakery } from '../../context/BakeryContext';
import { CandyIcon, KonpeitoIcon, StarIcon } from '../../components/KonpeitoIcon';

interface HouseDecoratorViewProps {
  mode: 'clean-house' | 'decorate-house';
  onBack: () => void;
}

const CLEAN_SPOTS = [
  { id: 'spot-bed', name: 'Gấp chăn gối phòng ngủ', emoji: '🛏️', coins: 25 },
  { id: 'spot-glass', name: 'Lau tủ kính trưng bày bánh', emoji: '🧁', coins: 30 },
  { id: 'spot-shelf', name: 'Sắp xếp kệ sách cổ tích', emoji: '📚', coins: 25 },
  { id: 'spot-balcony', name: 'Tưới chậu hoa hồng ban công', emoji: '🌹', coins: 35 },
  { id: 'spot-floor', name: 'Quét bụi đường bột trên sàn', emoji: '🧹', coins: 30 },
  { id: 'spot-tea', name: 'Rửa bộ ấm trà chiều', emoji: '🫖', coins: 35 },
];

const WALL_THEMES: Record<string, string> = {
  'Hồng Kem Dâu': 'linear-gradient(180deg, #ffe4ee 0%, #fff4f8 100%)',
  'Tím Oải Hương': 'linear-gradient(180deg, #ece1ff 0%, #f8f3ff 100%)',
  'Kem Vani Ấm': 'linear-gradient(180deg, #ffefd9 0%, #fff9f0 100%)',
  'Bạc Hà Mát': 'linear-gradient(180deg, #dbf7ec 0%, #f3fdf9 100%)',
};

const FLOOR_THEMES: Record<string, string> = {
  'Gỗ Sữa Ấm': '#f7e4d4',
  'Đá Hoa Hồng': '#fbe0ea',
  'Gỗ Nâu Cacao': '#e4cbbd',
  'Thảm Mây Trắng': '#f5f2ff',
};

export const HouseDecoratorView: React.FC<HouseDecoratorViewProps> = ({ mode, onBack }) => {
  const { entertainment, updateEntertainment, rewardActivity, pushToast } = useBakery();

  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string>('');
  const [newLayoutName, setNewLayoutName] = useState('');

  const ownedFurniture = useMemo(
    () => entertainment.inventory.filter((i) => i.category === 'furniture' && i.quantity > 0),
    [entertainment.inventory]
  );

  const activeLayout =
    entertainment.roomLayouts.find((l) => l.id === entertainment.activeRoomLayoutId) ||
    entertainment.roomLayouts[0];

  // ============================================================================
  // MODE 1: DỌN NHÀ
  // ============================================================================
  if (mode === 'clean-house') {
    const cleanedCount = entertainment.cleanedSpots.length;
    const handleCleanSpot = (spot: (typeof CLEAN_SPOTS)[number]) => {
      if (entertainment.cleanedSpots.includes(spot.id)) return;
      updateEntertainment((prev) => ({
        ...prev,
        cleanedSpots: [...prev.cleanedSpots, spot.id],
      }));
      rewardActivity({
        locationId: 'don-nha',
        coins: spot.coins,
        exp: 18,
        toastText: `Đã hoàn thành "${spot.name}"! 🧹✨`,
      });
    };

    const handleResetRoom = () => {
      updateEntertainment((prev) => ({ ...prev, cleanedSpots: [] }));
      pushToast('Đã làm mới danh sách việc dọn nhà hôm nay!', 'info');
    };

    return (
      <div className="space-y-6 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
            </button>
            <h1 className="font-display font-bold text-2xl sm:text-3xl">🧹 Khu Vực Dọn Nhà</h1>
            <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
              Hoàn thành các việc dọn dẹp để cày Dream, Candy, Star, EXP và hoàn thành nhiệm vụ hằng ngày ({cleanedCount}/{CLEAN_SPOTS.length}).
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/70">
              <span>⚡ Cày Level: +350 ~ +400 EXP / lượt dọn dẹp</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {cleanedCount === CLEAN_SPOTS.length && (
              <button
                type="button"
                onClick={handleResetRoom}
                className="h-10 px-5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
              >
                Dọn lượt mới ✨
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              aria-label="Đóng giao diện"
              title="Đóng giao diện"
              className="w-8 h-8 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CLEAN_SPOTS.map((spot) => {
            const done = entertainment.cleanedSpots.includes(spot.id);
            return (
              <div
                key={spot.id}
                className={`bakery-card rounded-3xl p-5 flex flex-col justify-between gap-4 ${
                  done ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100/80 dark:bg-rose-950/60 flex items-center justify-center text-2xl">
                    {spot.emoji}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{spot.name}</h3>
                    <div className="text-xs font-mono-num flex items-center gap-2 flex-wrap mt-0.5">
                      <span className="text-[var(--tbgm-primary)] font-bold inline-flex items-center gap-1">
                        <span>+350~500</span>
                        <KonpeitoIcon size="xs" />
                      </span>
                      <span className="tbgm-permanent-black font-bold inline-flex items-center gap-1">
                        <span>+150~200</span>
                        <CandyIcon size="xs" />
                      </span>
                      <span className="tbgm-permanent-black font-bold inline-flex items-center gap-1">
                        <span>+150~200</span>
                        <StarIcon size="xs" />
                      </span>
                      <span className="text-amber-700 dark:text-amber-300 font-bold inline-flex items-center gap-1">
                        <span>⚡ +350~400 EXP</span>
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => handleCleanSpot(spot)}
                  className="w-full h-9 rounded-full text-xs font-bold bakery-btn-primary disabled:opacity-50 cursor-pointer"
                >
                  {done ? 'Đã sạch bong ✓' : 'Dọn ngay 🧹'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // MODE 2: TRANG TRÍ NHÀ (Interactive 2D Grid Decorator + Save Multiple Layouts)
  // ============================================================================
  const updateActiveLayout = (updater: (l: typeof activeLayout) => typeof activeLayout) => {
    if (!activeLayout) return;
    updateEntertainment((prev) => ({
      ...prev,
      roomLayouts: prev.roomLayouts.map((l) => (l.id === activeLayout.id ? updater(l) : l)),
    }));
  };

  const handleCellClick = (x: number, y: number) => {
    if (!activeLayout) return;
    const existing = activeLayout.items.find((i) => i.x === x && i.y === y);
    if (existing) {
      // Rotate item on click
      updateActiveLayout((l) => ({
        ...l,
        items: l.items.map((it) =>
          it.instanceId === existing.instanceId
            ? { ...it, rotation: (it.rotation + 90) % 360 }
            : it
        ),
      }));
      return;
    }

    const chosen = ownedFurniture.find((f) => f.id === selectedFurnitureId) || ownedFurniture[0];
    if (!chosen) {
      pushToast('Hãy mua thêm nội thất tại Shop Nội Thất để đặt vào phòng nhé!', 'info');
      return;
    }

    updateActiveLayout((l) => ({
      ...l,
      items: [
        ...l.items,
        {
          instanceId: `inst-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          itemId: chosen.id,
          name: chosen.name,
          emoji: chosen.emoji,
          x,
          y,
          rotation: 0,
        },
      ],
    }));
    rewardActivity({
      locationId: 'trang-tri-nha',
      coins: 380,
      exp: 380,
      toastText: `Đã bài trí ${chosen.emoji} ${chosen.name} vào phòng! 🎨`,
    });
  };

  const removeFurnitureAt = (instanceId: string) => {
    updateActiveLayout((l) => ({
      ...l,
      items: l.items.filter((i) => i.instanceId !== instanceId),
    }));
  };

  const saveNewLayout = () => {
    if (!newLayoutName.trim() || !activeLayout) return;
    const id = `layout-${Date.now()}`;
    updateEntertainment((prev) => ({
      ...prev,
      roomLayouts: [
        ...prev.roomLayouts,
        {
          ...activeLayout,
          id,
          name: newLayoutName.trim(),
          items: activeLayout.items.map((i) => ({ ...i })),
        },
      ],
      activeRoomLayoutId: id,
    }));
    setNewLayoutName('');
    rewardActivity({
      locationId: 'trang-tri-nha',
      coins: 45,
      exp: 25,
      badge: '🎨 Kiến Trúc Sư Tiệm Bánh',
      toastText: 'Đã lưu bố cục phòng mới! 🎨',
    });
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Góc Giải Trí
          </button>
          <h1 className="font-display font-bold text-2xl sm:text-3xl">🎨 Trang Trí Nhà Ngọt Ngào</h1>
          <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
            Chọn nội thất sở hữu rồi nhấn vào ô trống để đặt; nhấn vào đồ đã đặt để xoay 90°!
          </p>
          <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/70">
            <span>⚡ Cày Level: +350 ~ +400 EXP / lượt đặt nội thất hoặc lưu thiết kế</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              rewardActivity({
                locationId: 'trang-tri-nha',
                coins: 380,
                exp: 385,
                toastText: 'Đã lưu bản thiết kế phòng hiện tại! ✨',
              })
            }
            className="h-10 px-5 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span className="inline-flex items-center gap-1 flex-wrap">
              <span>Lưu &amp; Nhận (+350~500</span>
              <KonpeitoIcon size="xs" />
              <span>· +150~200</span>
              <CandyIcon size="xs" />
              <span>· +150~200</span>
              <StarIcon size="xs" />
              <span>· +350~400 EXP)</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onBack}
            aria-label="Đóng giao diện"
            title="Đóng giao diện"
            className="w-8 h-8 rounded-full border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/35 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] hover:border-rose-300 hover:bg-rose-50/90 dark:hover:bg-rose-950/50 flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Layout Switcher & Wall/Floor Themes */}
      <div className="bakery-card rounded-3xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block font-bold mb-1">Bố cục đang chỉnh sửa</label>
          <select
            value={activeLayout?.id || ''}
            onChange={(e) =>
              updateEntertainment((p) => ({ ...p, activeRoomLayoutId: e.target.value }))
            }
            className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 font-bold"
          >
            {entertainment.roomLayouts.map((l) => (
              <option key={l.id} value={l.id}>
                🏡 {l.name} ({l.items.length} món)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-bold mb-1">Màu tường</label>
          <select
            value={activeLayout?.wallTheme || 'Hồng Kem Dâu'}
            onChange={(e) => updateActiveLayout((l) => ({ ...l, wallTheme: e.target.value }))}
            className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 font-bold"
          >
            {Object.keys(WALL_THEMES).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-bold mb-1">Sàn phòng</label>
          <select
            value={activeLayout?.floorTheme || 'Gỗ Sữa Ấm'}
            onChange={(e) => updateActiveLayout((l) => ({ ...l, floorTheme: e.target.value }))}
            className="w-full h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 font-bold"
          >
            {Object.keys(FLOOR_THEMES).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Furniture Palette */}
        <aside className="lg:col-span-4 bakery-card rounded-3xl p-4 space-y-3">
          <div className="font-bold text-sm">Nội thất bạn sở hữu ({ownedFurniture.length})</div>
          <div className="grid grid-cols-2 gap-2">
            {ownedFurniture.map((f) => {
              const active = (selectedFurnitureId || ownedFurniture[0]?.id) === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSelectedFurnitureId(f.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                      : 'border-[var(--tbgm-border)] bg-white/80 dark:bg-black/20'
                  }`}
                >
                  <div className="text-2xl">{f.emoji}</div>
                  <div className="text-xs font-bold truncate mt-1">{f.name}</div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2">
            <div className="text-xs font-bold">Lưu thành bố cục mới:</div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newLayoutName}
                onChange={(e) => setNewLayoutName(e.target.value)}
                placeholder="Tên bố cục mới..."
                className="flex-1 h-9 px-3 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs"
              />
              <button
                type="button"
                onClick={saveNewLayout}
                className="px-3 h-9 rounded-xl text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Lưu
              </button>
            </div>
          </div>
        </aside>

        {/* Interactive 8x5 Room Grid */}
        <div className="lg:col-span-8 bakery-card rounded-3xl p-4 sm:p-5 space-y-3">
          <div
            className="rounded-2xl p-3 sm:p-4 border-2 border-rose-200 dark:border-rose-800"
            style={{
              background: WALL_THEMES[activeLayout?.wallTheme || 'Hồng Kem Dâu'],
            }}
          >
            <div className="text-xs font-bold text-rose-900 mb-2 flex items-center justify-between">
              <span>🏡 {activeLayout?.name}</span>
              <span className="inline-flex items-center gap-1">
                <RotateCw className="w-3 h-3" /> Nhấn đồ để xoay · Nhấn ✕ để cất
              </span>
            </div>

            <div
              className="grid grid-cols-8 gap-1.5 p-2 rounded-2xl border border-rose-200/80"
              style={{
                backgroundColor: FLOOR_THEMES[activeLayout?.floorTheme || 'Gỗ Sữa Ấm'],
              }}
            >
              {Array.from({ length: 40 }, (_, idx) => {
                const x = idx % 8;
                const y = Math.floor(idx / 8);
                const placed = activeLayout?.items.find((i) => i.x === x && i.y === y);
                return (
                  <div
                    key={`${x}-${y}`}
                    onClick={() => handleCellClick(x, y)}
                    className="aspect-square rounded-xl border border-white/60 bg-white/40 hover:bg-white/80 flex items-center justify-center relative cursor-pointer transition-colors group"
                    title={placed ? `${placed.name} (Nhấn để xoay)` : 'Nhấn để đặt nội thất'}
                  >
                    {placed ? (
                      <>
                        <span
                          className="text-xl sm:text-2xl transition-transform duration-150 select-none"
                          style={{ transform: `rotate(${placed.rotation}deg)` }}
                        >
                          {placed.emoji}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFurnitureAt(placed.instanceId);
                          }}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white hidden group-hover:inline-flex items-center justify-center cursor-pointer"
                          aria-label="Cất món đồ này"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </>
                    ) : (
                      <Sparkles className="w-3 h-3 text-rose-300 opacity-0 group-hover:opacity-100" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
