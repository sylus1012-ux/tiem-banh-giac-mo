import React, { useEffect, useRef, useState } from 'react';
import {
  CloudSnow,
  Leaf,
  MoonStar,
  Snowflake,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { bakeryAudio } from '../utils/helpers';
import {
  MAGIC_WEATHER_LIST,
  useMagicWeather,
  type MagicWeatherId,
  type MagicWeatherIntensity,
} from '../utils/magicWeather';

const WeatherGlyph: React.FC<{ id: MagicWeatherId; className?: string }> = ({
  id,
  className = 'w-3.5 h-3.5',
}) => {
  switch (id) {
    case 'snow':
      return <Snowflake className={className} />;
    case 'autumn-leaves':
      return <Leaf className={className} />;
    case 'fireflies':
      return <Sparkles className={className} />;
    case 'midnight-snow':
      return <MoonStar className={className} />;
  }
};

const INTENSITY_OPTIONS: Array<{ id: MagicWeatherIntensity; label: string }> = [
  { id: 'gentle', label: 'Nhẹ nhàng' },
  { id: 'balanced', label: 'Vừa phải' },
  { id: 'lush', label: 'Lung linh' },
];

export const MagicWeatherPopover: React.FC = () => {
  const { pushToast } = useBakery();
  const {
    prefs,
    updatePrefs,
    clockLabel,
    realTimeWeatherId,
    activeWeatherId,
    activeWeather,
  } = useMagicWeather();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleToggleEnabled = () => {
    const nextEnabled = !prefs.enabled;
    updatePrefs((prev) => ({ ...prev, enabled: nextEnabled }));
    bakeryAudio.playChime(nextEnabled ? 1046.5 : 659.25);
    pushToast(
      nextEnabled
        ? `Đã bật Thời Tiết Phép Thuật (${activeWeather.name}) ${activeWeather.emoji}`
        : 'Đã tạm tắt hiệu ứng Thời Tiết Phép Thuật',
      'info'
    );
  };

  const handleSelectMode = (mode: 'auto' | MagicWeatherId) => {
    updatePrefs((prev) => ({ ...prev, enabled: true, mode }));
    bakeryAudio.playChime(1174.66);
    if (mode === 'auto') {
      pushToast('Thời Tiết Phép Thuật đang tự động thay đổi theo giờ thực tế ✨', 'sparkle');
    } else {
      const chosen = MAGIC_WEATHER_LIST.find((w) => w.id === mode);
      if (chosen) {
        pushToast(`Đang hiển thị hiệu ứng ${chosen.name} ${chosen.emoji}`, 'sparkle');
      }
    }
  };

  const handleSelectIntensity = (intensity: MagicWeatherIntensity) => {
    updatePrefs((prev) => ({ ...prev, enabled: true, intensity }));
    bakeryAudio.playChime(880);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors cursor-pointer shadow-xs ${
          open
            ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-blue-50/90 text-[var(--tbgm-primary)]'
            : prefs.enabled
              ? 'border-white/50 bg-white/80 dark:bg-blue-50/85 text-black dark:text-blue-800 hover:border-rose-300'
              : 'border-white/50 bg-white/60 dark:bg-blue-50/65 text-slate-500 hover:border-rose-300'
        }`}
        aria-label="Thời Tiết Phép Thuật theo khung giờ"
        aria-expanded={open}
        title={
          prefs.enabled
            ? `Thời Tiết Phép Thuật: ${activeWeather.name} (${prefs.mode === 'auto' ? 'Tự động' : 'Tùy chọn'})`
            : 'Thời Tiết Phép Thuật (Đang tắt)'
        }
      >
        {prefs.enabled ? (
          <span style={{ color: activeWeather.accentHex }}>
            <WeatherGlyph id={activeWeatherId} className="w-3.5 h-3.5" />
          </span>
        ) : (
          <CloudSnow className="w-3.5 h-3.5 opacity-60" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Bảng điều khiển Thời Tiết Phép Thuật"
          className="fixed sm:absolute right-2.5 sm:right-0 top-13 sm:top-10 z-50 w-[min(320px,calc(100vw-1.5rem))] max-h-[76vh] overflow-y-auto rounded-2xl bakery-card border border-[var(--tbgm-border)] p-4 shadow-xl space-y-3.5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display font-bold text-sm text-[var(--tbgm-text)] leading-tight flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-[var(--tbgm-primary)] shrink-0" />
                Thời Tiết Phép Thuật
              </h3>
              <p className="text-[11px] text-[var(--tbgm-muted)] mt-0.5 tabular-nums">
                {clockLabel} · {prefs.mode === 'auto' ? 'Tự động theo giờ thực tế' : 'Chế độ chọn tay'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng bảng thời tiết"
              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Active weather summary & master toggle */}
          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[var(--tbgm-border)]/70">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[var(--tbgm-text)] truncate">
                {activeWeather.emoji} {activeWeather.name}
              </div>
              <p className="text-[11px] text-[var(--tbgm-muted)] leading-snug mt-0.5">
                {activeWeather.poeticHint}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleEnabled}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                prefs.enabled
                  ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                  : 'bg-white/80 dark:bg-black/25 text-[var(--tbgm-muted)] border-[var(--tbgm-border)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              {prefs.enabled ? 'Đang bật' : 'Đang tắt'}
            </button>
          </div>

          {/* Mode selection: Real-time Auto + 4 manual previews */}
          <div className="space-y-2 pt-2.5 border-t border-[var(--tbgm-border)]/70">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--tbgm-text)]">
                Hiệu ứng hiển thị toàn tiệm
              </span>
              <button
                type="button"
                onClick={() => handleSelectMode('auto')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                  prefs.mode === 'auto' && prefs.enabled
                    ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                    : 'bg-white/75 dark:bg-black/20 text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
                }`}
              >
                Tự động theo giờ
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {MAGIC_WEATHER_LIST.map((item) => {
                const isSelected = prefs.enabled && prefs.mode === item.id;
                const isAutoActive = prefs.enabled && prefs.mode === 'auto' && realTimeWeatherId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMode(item.id)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--tbgm-primary)] bg-rose-50/90 dark:bg-rose-950/40 text-[var(--tbgm-text)]'
                        : isAutoActive
                          ? 'border-amber-300/90 bg-amber-50/70 dark:bg-amber-950/30 text-[var(--tbgm-text)]'
                          : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 text-[var(--tbgm-text)] hover:border-rose-300'
                    }`}
                  >
                    <span className="text-base leading-none shrink-0">{item.emoji}</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold leading-tight truncate">
                        {item.shortName}
                      </span>
                      <span className="block text-[10px] text-[var(--tbgm-muted)] tabular-nums mt-0.5">
                        {item.timeRangeLabel}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Intensity segmented control */}
          <div className="space-y-1.5 pt-2.5 border-t border-[var(--tbgm-border)]/70">
            <span className="block text-xs font-semibold text-[var(--tbgm-text)]">
              Mật độ hạt lung linh
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.06]">
              {INTENSITY_OPTIONS.map((opt) => {
                const active = prefs.intensity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectIntensity(opt.id)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-[var(--tbgm-primary)] shadow-xs'
                        : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
