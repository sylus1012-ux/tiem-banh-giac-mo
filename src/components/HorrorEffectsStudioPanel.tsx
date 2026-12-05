import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Play,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  HAUNTED_HORROR_EFFECTS,
  HORROR_EFFECT_CATEGORIES,
  type HauntedEffectPreset,
  type HorrorEffectCategory,
  type HorrorMotionArchetype,
} from '../data/horrorEffectsData';
import { LOCAL_MODULES_SYNCED_EVENT, notifyLocalModuleMutated } from '../utils/appSync';
import { recordHorrorBadgeProgress } from '../utils/horrorBadgesVault';
import { bakeryAudio } from '../utils/helpers';

export const HAUNTED_ACTIVE_EFFECT_KEY = 'tbgm_haunted_active_effect_v1';
export const HAUNTED_NOTEBOOK_STORAGE_KEY = 'tbgm_haunted_street_notebook_v1';
export const HAUNTED_EFFECT_CHANGED_EVENT = 'tbgm-haunted-effect-changed';

export const MOTION_CLASS_BY_ARCHETYPE: Record<HorrorMotionArchetype, string> = {
  'eclipse-orbit': 'tbgm-hfx-eclipse-orbit',
  'mist-drift': 'tbgm-hfx-mist-drift',
  'pendulum-freeze': 'tbgm-hfx-pendulum-freeze',
  'eye-watcher': 'tbgm-hfx-eye-watcher',
  'ember-rise': 'tbgm-hfx-ember-rise',
  'mirror-shatter': 'tbgm-hfx-mirror-shatter',
  'vhs-scanline': 'tbgm-hfx-vhs-scanline',
  'circus-sway': 'tbgm-hfx-circus-sway',
  'candle-flicker': 'tbgm-hfx-candle-flicker',
  'bat-swoop': 'tbgm-hfx-bat-swoop',
  'spider-descend': 'tbgm-hfx-spider-descend',
  'ash-rain': 'tbgm-hfx-ash-rain',
  'shadow-pulse': 'tbgm-hfx-shadow-pulse',
  'poison-bubble': 'tbgm-hfx-poison-bubble',
  'door-creak': 'tbgm-hfx-door-creak',
  'pastel-float': 'tbgm-hfx-pastel-float',
};

const STAGE_POSITIONS = [
  'top-4 left-6 text-2xl',
  'top-6 right-8 text-3xl',
  'bottom-5 left-12 text-xl',
  'bottom-4 right-14 text-2xl',
  'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-4xl opacity-35',
] as const;

function readActiveEffectId(): HauntedEffectPreset {
  try {
    const raw = window.localStorage.getItem(HAUNTED_ACTIVE_EFFECT_KEY);
    if (raw) {
      const found = HAUNTED_HORROR_EFFECTS.find((e) => e.id === raw);
      if (found) return found;
    }
  } catch {
    // ignore storage restrictions
  }
  return HAUNTED_HORROR_EFFECTS[0];
}

function readDiscoveredEffectIds(): string[] {
  try {
    const raw = window.localStorage.getItem(HAUNTED_NOTEBOOK_STORAGE_KEY);
    if (!raw) return [HAUNTED_HORROR_EFFECTS[0].id];
    const parsed = JSON.parse(raw) as { discoveredIds?: unknown };
    if (Array.isArray(parsed.discoveredIds)) {
      const clean = parsed.discoveredIds.filter((id): id is string => typeof id === 'string');
      return clean.length > 0 ? clean : [HAUNTED_HORROR_EFFECTS[0].id];
    }
  } catch {
    // ignore
  }
  return [HAUNTED_HORROR_EFFECTS[0].id];
}

function saveDiscoveredEffectId(id: string): string[] {
  try {
    const raw = window.localStorage.getItem(HAUNTED_NOTEBOOK_STORAGE_KEY);
    const parsed = raw
      ? (JSON.parse(raw) as { discoveredIds?: string[]; notes?: unknown[] })
      : { discoveredIds: [HAUNTED_HORROR_EFFECTS[0].id], notes: [] };
    const existing = Array.isArray(parsed.discoveredIds) ? parsed.discoveredIds : [];
    if (existing.includes(id)) return existing;
    const nextDiscovered = [...existing, id];
    const nextState = {
      discoveredIds: nextDiscovered,
      notes: Array.isArray(parsed.notes) ? parsed.notes.slice(0, 30) : [],
    };
    window.localStorage.setItem(HAUNTED_NOTEBOOK_STORAGE_KEY, JSON.stringify(nextState));
    notifyLocalModuleMutated(HAUNTED_NOTEBOOK_STORAGE_KEY);
    return nextDiscovered;
  } catch {
    return [id];
  }
}

export interface HorrorEffectsStudioPanelProps {
  onEffectActivated?: (effect: HauntedEffectPreset, unlockedBadgeTitle?: string) => void;
}

export const HorrorEffectsStudioPanel: React.FC<HorrorEffectsStudioPanelProps> = React.memo(
  ({ onEffectActivated }) => {
    const [activeEffect, setActiveEffect] = useState<HauntedEffectPreset>(() =>
      readActiveEffectId()
    );
    const [discoveredIds, setDiscoveredIds] = useState<string[]>(() =>
      readDiscoveredEffectIds()
    );
    const [selectedCategory, setSelectedCategory] = useState<'all' | HorrorEffectCategory>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [showAllEffects, setShowAllEffects] = useState<boolean>(false);
    const [autoShuffle, setAutoShuffle] = useState<boolean>(false);
    const [bgmPlaying, setBgmPlaying] = useState<boolean>(false);

    useEffect(() => {
      const refreshFromStorage = () => {
        setActiveEffect(readActiveEffectId());
        setDiscoveredIds(readDiscoveredEffectIds());
      };
      const onEffectChanged = (ev: Event) => {
        const detail = (ev as CustomEvent<{ id?: string }>).detail;
        if (detail?.id) {
          const found = HAUNTED_HORROR_EFFECTS.find((e) => e.id === detail.id);
          if (found) setActiveEffect(found);
        }
        setDiscoveredIds(readDiscoveredEffectIds());
      };
      const onSynced = (ev: Event) => {
        const key = (ev as CustomEvent<{ key?: string }>).detail?.key;
        if (!key || key === HAUNTED_ACTIVE_EFFECT_KEY || key === HAUNTED_NOTEBOOK_STORAGE_KEY) {
          refreshFromStorage();
        }
      };

      window.addEventListener(HAUNTED_EFFECT_CHANGED_EVENT, onEffectChanged);
      window.addEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
      window.addEventListener('storage', refreshFromStorage);
      return () => {
        window.removeEventListener(HAUNTED_EFFECT_CHANGED_EVENT, onEffectChanged);
        window.removeEventListener(LOCAL_MODULES_SYNCED_EVENT, onSynced);
        window.removeEventListener('storage', refreshFromStorage);
      };
    }, []);

    useEffect(() => {
      return () => {
        bakeryAudio.stopHauntedMelody();
      };
    }, []);

    const activateEffect = useCallback(
      (effect: HauntedEffectPreset, playAudio = true) => {
        setActiveEffect(effect);
        try {
          window.localStorage.setItem(HAUNTED_ACTIVE_EFFECT_KEY, effect.id);
          notifyLocalModuleMutated(HAUNTED_ACTIVE_EFFECT_KEY);
          window.dispatchEvent(
            new CustomEvent(HAUNTED_EFFECT_CHANGED_EVENT, { detail: { id: effect.id } })
          );
        } catch {
          // ignore storage quota errors
        }

        const nextDiscovered = saveDiscoveredEffectId(effect.id);
        setDiscoveredIds(nextDiscovered);

        const badgeRes = recordHorrorBadgeProgress(
          {},
          { effectsDiscoveredCount: nextDiscovered.length }
        );

        if (playAudio) {
          bakeryAudio.playHorrorSampleOnce(effect.sfxKind);
          if (bgmPlaying) {
            bakeryAudio.startHauntedMelody(effect.soundStyle);
          }
        }

        onEffectActivated?.(effect, badgeRes.newlyUnlocked[0]?.title);
      },
      [bgmPlaying, onEffectActivated]
    );

    const handleRandomEffect = useCallback(() => {
      const pool = HAUNTED_HORROR_EFFECTS.filter((e) => e.id !== activeEffect.id);
      const picked = pool[Math.floor(Math.random() * pool.length)] || HAUNTED_HORROR_EFFECTS[0];
      activateEffect(picked, true);
    }, [activeEffect.id, activateEffect]);

    useEffect(() => {
      if (!autoShuffle) return;
      const timer = window.setInterval(() => {
        if (document.hidden) return;
        const pool = HAUNTED_HORROR_EFFECTS.filter((e) => e.id !== activeEffect.id);
        const picked =
          pool[Math.floor(Math.random() * pool.length)] || HAUNTED_HORROR_EFFECTS[0];
        activateEffect(picked, false);
      }, 6000);
      return () => window.clearInterval(timer);
    }, [autoShuffle, activeEffect.id, activateEffect]);

    const toggleBgm = () => {
      if (bgmPlaying) {
        bakeryAudio.stopHauntedMelody();
        setBgmPlaying(false);
      } else {
        bakeryAudio.startHauntedMelody(activeEffect.soundStyle);
        setBgmPlaying(true);
      }
    };

    const categoryCounts = useMemo(() => {
      const map: Record<string, number> = { all: HAUNTED_HORROR_EFFECTS.length };
      for (const item of HAUNTED_HORROR_EFFECTS) {
        map[item.category] = (map[item.category] || 0) + 1;
      }
      return map;
    }, []);

    const filteredEffects = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return HAUNTED_HORROR_EFFECTS.filter((ef) => {
        if (selectedCategory !== 'all' && ef.category !== selectedCategory) return false;
        if (!q) return true;
        return (
          ef.name.toLowerCase().includes(q) ||
          ef.lore.toLowerCase().includes(q) ||
          ef.categoryLabel.toLowerCase().includes(q)
        );
      });
    }, [selectedCategory, searchQuery]);

    const visibleEffects = useMemo(() => {
      if (showAllEffects || selectedCategory !== 'all' || searchQuery.trim().length > 0) {
        return filteredEffects;
      }
      return filteredEffects.slice(0, 12);
    }, [filteredEffects, showAllEffects, selectedCategory, searchQuery]);

    const motionClass =
      MOTION_CLASS_BY_ARCHETYPE[activeEffect.motionArchetype] || 'tbgm-hfx-veil-pulse';
    const discoveredSet = useMemo(() => new Set(discoveredIds), [discoveredIds]);

    return (
      <section className="bakery-card rounded-3xl p-4 sm:p-6 border-2 border-amber-500/45 tbgm-permanent-white text-white shadow-xl space-y-4">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                KHO HIỆU ỨNG HOẠT ẢNH KINH DỊ GPU 60FPS · ĐÃ KHÁM PHÁ{' '}
                <span className="font-mono-num">
                  {discoveredIds.length}/{HAUNTED_HORROR_EFFECTS.length}
                </span>
              </span>
            </div>
            <h3 className="font-display font-bold text-lg sm:text-xl text-white">
              🌑 Kho {HAUNTED_HORROR_EFFECTS.length} Hiệu Ứng Hoạt Ảnh Rùng Rợn &amp; Tâm Linh
            </h3>
            <p className="text-xs font-semibold text-white/90 leading-relaxed">
              Chạm vào bất kỳ hiệu ứng nào để kích hoạt hoạt ảnh trực tiếp trên Sân Khấu Hiện
              Trường &amp; đồng bộ ngay vào Sổ Tay Ma Ám của Khu Phố Ma Ám.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomEffect}
              className="min-h-[40px] px-4 rounded-xl bg-rose-800/90 hover:bg-rose-700 border-2 border-amber-400/75 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Hiệu Ứng</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoShuffle((v) => !v)}
              className={`min-h-[40px] px-3.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                autoShuffle
                  ? 'bg-amber-700/85 border-amber-300'
                  : 'bg-black/55 hover:bg-rose-950/75 border-amber-500/45'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{autoShuffle ? 'Đang Tự Đổi 6s' : 'Tự Đổi 6s'}</span>
            </button>

            <button
              type="button"
              onClick={toggleBgm}
              className={`min-h-[40px] px-3.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                bgmPlaying
                  ? 'bg-emerald-800/85 border-emerald-400'
                  : 'bg-black/55 hover:bg-indigo-950/75 border-indigo-400/45'
              }`}
            >
              {bgmPlaying ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{bgmPlaying ? 'Tắt Nhạc Nền' : 'Nhạc Nền Ma Ám'}</span>
            </button>
          </div>
        </div>

        {/* Live 60FPS GPU Preview Stage */}
        <div
          className={`relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br ${activeEffect.overlayClass} p-4 sm:p-5 min-h-[168px] flex flex-col justify-between gap-3`}
          style={{ contain: 'layout paint style' }}
        >
          {/* Radial aura pulse layer (GPU opacity + scale3d only) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 tbgm-hfx-veil-pulse"
            style={{
              background: `radial-gradient(circle at 72% 35%, ${activeEffect.glowRgba} 0%, rgba(10, 4, 12, 0.05) 68%)`,
            }}
          />

          {/* Horizontal CRT/spectral scan sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-10 tbgm-hfx-scanline"
            style={{
              background: `linear-gradient(180deg, transparent 0%, ${activeEffect.glowRgba} 50%, transparent 100%)`,
            }}
          />

          {/* Capped 5 GPU-composited animated motif particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none">
            {[
              activeEffect.particles[0],
              activeEffect.particles[1],
              activeEffect.particles[2],
              activeEffect.particles[0],
              activeEffect.emoji,
            ].map((symbol, idx) => (
              <span
                key={`${activeEffect.id}-p-${idx}`}
                className={`absolute ${STAGE_POSITIONS[idx]} ${motionClass}`}
                style={{ animationDelay: `${idx * 0.38}s` }}
              >
                {symbol}
              </span>
            ))}
          </div>

          {/* Foreground Live Stage Info */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-extrabold tracking-wide text-amber-200 font-mono-num">
                HIỆU ỨNG #{String(activeEffect.index).padStart(2, '0')} ·{' '}
                {activeEffect.categoryLabel.toUpperCase()} · {activeEffect.intensityLabel}
              </div>
              <h4 className="font-display font-bold text-lg sm:text-2xl text-white flex items-center gap-2">
                <span>{activeEffect.emoji}</span>
                <span>{activeEffect.name}</span>
              </h4>
              <p className="text-xs sm:text-sm font-medium text-white/95 leading-relaxed">
                {activeEffect.lore}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => bakeryAudio.playHorrorSampleOnce(activeEffect.sfxKind)}
                className="min-h-[40px] px-3.5 rounded-xl bg-black/60 hover:bg-rose-950/80 border border-amber-400/60 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Thử Âm Thanh Hiện Trường</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs + Search Input */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-amber-200/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm hiệu ứng (trăng máu, VHS, rối sứ, ma trơi, pastel...)"
                className="w-full min-h-[40px] pl-9 pr-3.5 rounded-2xl border border-amber-500/45 bg-black/60 text-xs font-bold text-white placeholder:text-white/55"
              />
            </div>
            <div className="text-xs font-extrabold font-mono-num px-3.5 min-h-[40px] rounded-2xl bg-black/50 border border-amber-500/35 inline-flex items-center justify-center shrink-0">
              Hiển thị {visibleEffects.length}/{filteredEffects.length} hiệu ứng
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap tbgm-no-scrollbar pb-1">
            {HORROR_EFFECT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-rose-800/90 border-amber-300 shadow-xs'
                      : 'bg-black/55 border-amber-500/35 hover:bg-rose-950/75'
                  }`}
                >
                  {cat.emoji} {cat.label} ({categoryCounts[cat.id] || 0})
                </button>
              );
            })}
          </div>
        </div>

        {/* 56 Horror Effects Grid (content-visibility isolated cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {visibleEffects.map((ef) => {
            const isSelected = ef.id === activeEffect.id;
            const unlocked = discoveredSet.has(ef.id);
            const cardMotion = MOTION_CLASS_BY_ARCHETYPE[ef.motionArchetype] || 'tbgm-hfx-veil-pulse';
            return (
              <button
                key={ef.id}
                type="button"
                onClick={() => activateEffect(ef, true)}
                className={`tbgm-perf-grid-card relative overflow-hidden rounded-2xl border-2 p-3.5 text-left flex flex-col justify-between gap-2.5 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-rose-950/85 border-amber-300 shadow-lg'
                    : 'bg-black/55 hover:bg-rose-950/70 border-amber-500/35'
                }`}
              >
                {/* Single lightweight animated emblem inside card when active */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl bg-black/60 border border-amber-400/45 flex items-center justify-center text-xl shrink-0 ${
                        isSelected ? cardMotion : ''
                      }`}
                    >
                      {ef.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-amber-200 font-mono-num truncate">
                        #{String(ef.index).padStart(2, '0')} · {ef.intensityLabel}
                      </div>
                      <h4 className="font-display font-bold text-xs sm:text-sm text-white leading-snug line-clamp-2">
                        {ef.name}
                      </h4>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] font-medium text-white/90 leading-relaxed line-clamp-2">
                  {ef.lore}
                </p>

                <div className="pt-2 border-t border-amber-500/25 flex items-center justify-between gap-2 text-[11px] font-extrabold">
                  <span className="text-white/80 truncate">{ef.categoryLabel}</span>
                  <span
                    className={
                      isSelected
                        ? 'text-amber-300 shrink-0'
                        : unlocked
                          ? 'text-emerald-300 shrink-0'
                          : 'text-white/75 shrink-0'
                    }
                  >
                    {isSelected ? '● Đang Bật' : unlocked ? '✓ Đã Mở' : 'Chạm Thử'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {filteredEffects.length === 0 && (
          <div className="rounded-2xl bg-black/50 border border-amber-500/35 p-6 text-center text-xs font-bold text-white/85">
            Không tìm thấy hiệu ứng phù hợp với từ khóa "{searchQuery}". Anh thử xóa bộ lọc xem sao nhé!
          </div>
        )}

        {filteredEffects.length > visibleEffects.length && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setShowAllEffects(true)}
              className="min-h-[44px] px-6 rounded-full bg-rose-900/90 hover:bg-rose-800 border-2 border-amber-400/80 text-xs sm:text-sm font-extrabold cursor-pointer shadow-md"
            >
              ✨ Xem toàn bộ {filteredEffects.length} hiệu ứng hoạt ảnh kinh dị (+
              {filteredEffects.length - visibleEffects.length} hiệu ứng còn lại)
            </button>
          </div>
        )}
      </section>
    );
  }
);
