import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudSnow,
  Dices,
  Flame,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Sun,
  Type,
  Wand2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { setMidnightCursedMode, useMidnightCursedMode } from '../utils/dreamNightStore';
import { ACCENT_PRESETS } from '../data/presets';
import { DEFAULT_WEB_FONT_ID, getWebFontById, WEB_FONTS } from '../data/fonts';
import {
  hexToHsl,
  hslToHex,
  normalizeHex,
  randomHexColor,
} from '../utils/colorTheme';
import { bakeryAudio } from '../utils/helpers';
import {
  MAGIC_WEATHER_LIST,
  useMagicWeather,
  type MagicWeatherId,
  type MagicWeatherIntensity,
} from '../utils/magicWeather';
import type { AccentPresetKey } from '../types';

type PaletteTab = 'interface' | 'text' | 'weather';

const WEATHER_INTENSITY_OPTIONS: Array<{ id: MagicWeatherIntensity; label: string }> = [
  { id: 'gentle', label: 'Nhẹ nhàng' },
  { id: 'balanced', label: 'Vừa phải' },
  { id: 'lush', label: 'Lung linh' },
];

const DEFAULT_CUSTOM_TEXT = {
  enabled: false,
  textHex: '#1e40af',
  savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
  fontId: DEFAULT_WEB_FONT_ID,
};

export const ThemePalettePopover: React.FC = () => {
  const { settings, updateSettings, pushToast } = useBakery();
  const isMidnight = useMidnightCursedMode();
  const {
    prefs: weatherPrefs,
    updatePrefs: updateWeatherPrefs,
    clockLabel,
    realTimeWeatherId,
    activeWeather,
  } = useMagicWeather();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PaletteTab>('interface');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const customTheme = settings.customTheme || {
    enabled: false,
    primaryHex: '#d93b68',
    customBgHex: '',
    savedColors: [],
  };

  const customText = {
    ...DEFAULT_CUSTOM_TEXT,
    ...(settings.customText || {}),
    savedTextColors: Array.isArray(settings.customText?.savedTextColors)
      ? settings.customText.savedTextColors
      : DEFAULT_CUSTOM_TEXT.savedTextColors,
  };

  const activePreset = ACCENT_PRESETS[settings.accent] || ACCENT_PRESETS.strawberry;
  const currentHex = customTheme.enabled ? customTheme.primaryHex : activePreset.primary;
  const hsl = hexToHsl(currentHex);

  const fallbackTextHex = settings.theme === 'dark' ? '#1e40af' : activePreset.textLight;
  const currentTextHex = customText.enabled
    ? normalizeHex(customText.textHex) || fallbackTextHex
    : fallbackTextHex;
  const textHsl = hexToHsl(currentTextHex);
  const activeFont = getWebFontById(customText.fontId);

  const activeBgHex =
    normalizeHex(customTheme.customBgHex || '') ||
    (settings.theme === 'dark' ? activePreset.bgDark : activePreset.bgLight);
  const bgHsl = hexToHsl(activeBgHex);

  const [hexInput, setHexInput] = useState(currentHex);
  const [bgHexInput, setBgHexInput] = useState(activeBgHex);
  const [textHexInput, setTextHexInput] = useState(currentTextHex);

  useEffect(() => {
    setHexInput(currentHex);
  }, [currentHex]);

  useEffect(() => {
    setBgHexInput(activeBgHex);
  }, [activeBgHex]);

  useEffect(() => {
    setTextHexInput(currentTextHex);
  }, [currentTextHex]);

  // Close popover on outside click or Escape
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

  // ---- Tab 1: Interface Palette Actions ----
  const applyCustomPrimary = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => ({
      ...prev,
      customTheme: {
        ...prev.customTheme,
        enabled: true,
        primaryHex: normalized,
      },
    }));
  };

  const applyCustomBg = (hex: string) => {
    const normalized = normalizeHex(hex);
    updateSettings((prev) => ({
      ...prev,
      customTheme: {
        ...prev.customTheme,
        enabled: true,
        primaryHex: prev.customTheme.enabled ? prev.customTheme.primaryHex : currentHex,
        customBgHex: normalized || '',
      },
    }));
  };

  const handleHexInputChange = (val: string) => {
    setHexInput(val);
    const normalized = normalizeHex(val);
    if (normalized) {
      applyCustomPrimary(normalized);
    }
  };

  const handleBgHexInputChange = (val: string) => {
    setBgHexInput(val);
    const normalized = normalizeHex(val);
    if (normalized) {
      applyCustomBg(normalized);
    }
  };

  const handleSaveCurrentColor = () => {
    const normalized = normalizeHex(currentHex);
    if (!normalized) return;
    const alreadyExists = customTheme.savedColors.some(
      (c) => c.toLowerCase() === normalized.toLowerCase()
    );
    if (alreadyExists) {
      pushToast('Màu giao diện này đã có trong bảng màu của bạn rồi ♡', 'info');
      return;
    }
    updateSettings((prev) => ({
      ...prev,
      customTheme: {
        ...prev.customTheme,
        enabled: true,
        primaryHex: normalized,
        savedColors: [normalized, ...prev.customTheme.savedColors],
      },
    }));
    pushToast(`Đã lưu màu giao diện ${normalized.toUpperCase()} vào bảng màu vô hạn! 🎨`, 'sparkle');
  };

  const handleRemoveSavedColor = (hex: string) => {
    updateSettings((prev) => ({
      ...prev,
      customTheme: {
        ...prev.customTheme,
        savedColors: prev.customTheme.savedColors.filter((c) => c !== hex),
      },
    }));
  };

  const handleSelectPreset = (key: AccentPresetKey) => {
    updateSettings((prev) => ({
      ...prev,
      accent: key,
      customTheme: {
        ...prev.customTheme,
        enabled: false,
        customBgHex: '',
      },
    }));
  };

  const handleResetDefault = () => {
    updateSettings((prev) => ({
      ...prev,
      accent: 'strawberry',
      customTheme: {
        ...prev.customTheme,
        enabled: false,
        primaryHex: '#d93b68',
        customBgHex: '',
      },
    }));
    pushToast('Đã khôi phục bảng màu giao diện Dâu Ngọt mặc định 🍓', 'info');
  };

  // ---- Tab 2: Unlimited Text Color & Web Fonts Actions ----
  const applyCustomTextColor = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT,
          ...prevText,
          enabled: true,
          textHex: normalized,
        },
      };
    });
  };

  const handleTextHexInputChange = (val: string) => {
    setTextHexInput(val);
    const normalized = normalizeHex(val);
    if (normalized) {
      applyCustomTextColor(normalized);
    }
  };

  const handleSaveCurrentTextColor = () => {
    const normalized = normalizeHex(currentTextHex);
    if (!normalized) return;
    const alreadyExists = customText.savedTextColors.some(
      (c) => c.toLowerCase() === normalized.toLowerCase()
    );
    if (alreadyExists) {
      pushToast('Màu chữ này đã có trong bảng màu chữ của bạn rồi ♡', 'info');
      return;
    }
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT;
      const list = Array.isArray(prevText.savedTextColors)
        ? prevText.savedTextColors
        : DEFAULT_CUSTOM_TEXT.savedTextColors;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT,
          ...prevText,
          enabled: true,
          textHex: normalized,
          savedTextColors: [normalized, ...list],
        },
      };
    });
    pushToast(`Đã lưu màu chữ ${normalized.toUpperCase()} vào bảng màu chữ vô hạn! 🔤`, 'sparkle');
  };

  const handleRemoveSavedTextColor = (hex: string) => {
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT;
      const list = Array.isArray(prevText.savedTextColors)
        ? prevText.savedTextColors
        : DEFAULT_CUSTOM_TEXT.savedTextColors;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT,
          ...prevText,
          savedTextColors: list.filter((c) => c !== hex),
        },
      };
    });
  };

  const handleResetTextColor = () => {
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT,
          ...prevText,
          enabled: false,
        },
      };
    });
    pushToast('Đã đặt lại màu chữ mặc định theo chế độ Sáng/Tối ✨', 'info');
  };

  const handleSelectFont = (fontId: string) => {
    const chosen = getWebFontById(fontId);
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT,
          ...prevText,
          fontId: chosen.id,
        },
      };
    });
    pushToast(`Đã đổi font chữ toàn web sang ${chosen.name}! 🔤`, 'sparkle');
  };

  // ---- Tab 3: Magic Weather Actions ----
  const handleToggleWeatherEnabled = () => {
    const nextEnabled = !weatherPrefs.enabled;
    updateWeatherPrefs((prev) => ({ ...prev, enabled: nextEnabled }));
    bakeryAudio.playChime(nextEnabled ? 1046.5 : 659.25);
    pushToast(
      nextEnabled
        ? `Đã bật Thời Tiết Phép Thuật (${activeWeather.name}) ${activeWeather.emoji}`
        : 'Đã tạm tắt hiệu ứng Thời Tiết Phép Thuật',
      'info'
    );
  };

  const handleSelectWeatherMode = (mode: 'auto' | MagicWeatherId) => {
    updateWeatherPrefs((prev) => ({ ...prev, enabled: true, mode }));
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

  const handleSelectWeatherIntensity = (intensity: MagicWeatherIntensity) => {
    updateWeatherPrefs((prev) => ({ ...prev, enabled: true, intensity }));
    bakeryAudio.playChime(880);
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Compact Light/Dark/Flame Mode Icon Button (opens unlimited Interface & Text/Font palette) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors cursor-pointer ${
          open
            ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-blue-50/90 text-[var(--tbgm-primary)]'
            : isMidnight
              ? 'bg-[#2a0f3d] border-fuchsia-400 text-amber-200 hover:bg-[#3a1554]'
              : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-blue-50/85 text-[var(--tbgm-text)] hover:border-[var(--tbgm-primary)]'
        }`}
        aria-label="Chế độ Sáng, Tối, Ngọn Lửa 00:00 và bảng màu vô hạn"
        aria-expanded={open}
        title="Chế độ Sáng / Tối / Ngọn lửa 00:00 & Bảng màu vô hạn tùy chỉnh"
      >
        {isMidnight ? (
          <Flame className="w-3.5 h-3.5 text-fuchsia-300" />
        ) : settings.theme === 'light' ? (
          <Moon className="w-3.5 h-3.5" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-500" />
        )}
        {(customTheme.enabled || customText.enabled || isMidnight) && (
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white dark:border-blue-900"
            style={{
              backgroundColor: isMidnight
                ? '#e879f9'
                : customText.enabled
                  ? currentTextHex
                  : customTheme.primaryHex,
            }}
          />
        )}
      </button>

      {/* Compact Dropdown Popover with 3 Separate Tabs */}
      {open && (
        <div
          role="dialog"
          aria-label="Bảng màu giao diện, màu chữ và font chữ không giới hạn"
          className="fixed sm:absolute right-2.5 sm:right-0 top-13 sm:top-10 z-50 w-[min(296px,calc(100vw-2.5rem))] max-h-[68vh] overflow-y-auto rounded-2xl bakery-card border border-[var(--tbgm-border)] p-3 shadow-xl space-y-2.5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 font-display font-bold text-xs">
              <Palette className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>Sáng Tối · Ngọn Lửa & Màu Vô Hạn</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-6 h-6 rounded-lg inline-flex items-center justify-center hover:bg-black/5 dark:hover:bg-blue-200/40 cursor-pointer"
              aria-label="Đóng bảng màu"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Light / Dark / Flame 00:00 Mode Switch Bar */}
          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border border-[var(--tbgm-border)] bg-black/[0.03] dark:bg-blue-50/75">
            <button
              type="button"
              onClick={() => updateSettings((p) => ({ ...p, theme: 'light' }))}
              className={`h-7 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Sun className="w-3 h-3 shrink-0" />
              <span>Sáng</span>
            </button>
            <button
              type="button"
              onClick={() => updateSettings((p) => ({ ...p, theme: 'dark' }))}
              className={`h-7 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Moon className="w-3 h-3 shrink-0" />
              <span>Tối</span>
            </button>
            <button
              type="button"
              onClick={() => setMidnightCursedMode(!isMidnight)}
              aria-pressed={isMidnight}
              title={
                isMidnight
                  ? 'Tắt Chế độ Ngọn Lửa 00:00 (Tiệm Bánh Nửa Đêm)'
                  : 'Bật Chế độ Ngọn Lửa 00:00 (Tiệm Bánh Nửa Đêm & Lò Bánh Bóng Đêm)'
              }
              className={`h-7 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                isMidnight
                  ? 'bg-[#2a0f3d] border border-fuchsia-400 text-amber-200 shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-purple-700'
              }`}
            >
              <Flame
                className={`w-3 h-3 shrink-0 ${isMidnight ? 'text-fuchsia-300' : 'text-purple-600'}`}
              />
              <span className="font-mono-num">00:00</span>
            </button>
          </div>

          {/* THREE TABS: (1) Giao Diện | (2) Chữ & Font | (3) Thời Tiết */}
          <div
            role="tablist"
            aria-label="Phân mục tùy biến giao diện và thời tiết phép thuật"
            className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-blue-50/85"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'interface'}
              onClick={() => setActiveTab('interface')}
              className={`h-7 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'interface'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Palette className="w-3 h-3 shrink-0" />
              <span>Giao Diện</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              onClick={() => setActiveTab('text')}
              className={`h-7 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'text'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Type className="w-3 h-3 shrink-0" />
              <span>Chữ & Font</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'weather'}
              onClick={() => setActiveTab('weather')}
              className={`h-7 rounded-lg text-[10px] font-extrabold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'weather'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <CloudSnow className="w-3 h-3 shrink-0" />
              <span>Thời Tiết</span>
            </button>
          </div>

          {activeTab === 'interface' ? (
            <div role="tabpanel" className="space-y-2.5">
              {/* Unlimited Free Spectrum Interface Color Picker */}
              <div className="space-y-2 pt-1.5 border-t border-[var(--tbgm-border)]">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[11px] font-bold">Màu chủ đạo (16,7 triệu màu)</span>
                  <button
                    type="button"
                    onClick={() => applyCustomPrimary(randomHexColor())}
                    className="h-6 px-2 rounded-full text-[10px] font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer shrink-0"
                    title="Đổi ngẫu nhiên một màu giao diện mới"
                  >
                    <Dices className="w-3 h-3 text-[var(--tbgm-primary)]" />
                    <span>Ngẫu nhiên</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <label
                    className="relative w-8 h-7.5 rounded-lg border border-[var(--tbgm-border)] overflow-hidden shrink-0 cursor-pointer shadow-xs"
                    title="Bấm để mở bảng chọn màu giao diện tự do"
                  >
                    <input
                      type="color"
                      value={currentHex}
                      onChange={(e) => applyCustomPrimary(e.target.value)}
                      className="absolute inset-0 w-12 h-12 -top-2 -left-2 cursor-pointer"
                      aria-label="Chọn màu giao diện web tự do"
                    />
                  </label>

                  <input
                    type="text"
                    value={hexInput}
                    onChange={(e) => handleHexInputChange(e.target.value)}
                    maxLength={7}
                    spellCheck={false}
                    placeholder="#d93b68"
                    aria-label="Nhập mã màu HEX giao diện"
                    className="flex-1 min-w-0 h-7.5 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-blue-50/90 font-mono-num text-[11px] font-bold uppercase focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />

                  <button
                    type="button"
                    onClick={handleSaveCurrentColor}
                    className="h-7.5 px-2 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                    title="Lưu màu giao diện này vào bảng màu riêng"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Lưu</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div>
                    <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                      <span>Sắc độ (Hue)</span>
                      <span className="font-mono-num">{hsl.h}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={hsl.h}
                      onChange={(e) =>
                        applyCustomPrimary(
                          hslToHex(
                            Number(e.target.value),
                            Math.max(35, hsl.s),
                            Math.min(62, Math.max(35, hsl.l))
                          )
                        )
                      }
                      aria-label="Thanh chọn sắc độ màu giao diện"
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Độ tươi</span>
                        <span className="font-mono-num">{hsl.s}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={hsl.s}
                        onChange={(e) =>
                          applyCustomPrimary(hslToHex(hsl.h, Number(e.target.value), hsl.l))
                        }
                        aria-label="Độ bão hòa màu giao diện"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, ${hslToHex(hsl.h, 0, 50)}, ${hslToHex(hsl.h, 100, 50)})`,
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Màu độ sáng</span>
                        <span className="font-mono-num">{hsl.l}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={hsl.l}
                        onChange={(e) =>
                          applyCustomPrimary(hslToHex(hsl.h, hsl.s, Number(e.target.value)))
                        }
                        aria-label="Màu độ sáng giao diện vô hạn"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, #000000, ${hslToHex(hsl.h, hsl.s, 50)}, #ffffff)`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Full Unlimited Web Brightness & Background Color Spectrum */}
                <div className="space-y-1.5 pt-1.5 border-t border-[var(--tbgm-border)]">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-bold">Màu độ sáng & nền web vô hạn</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => applyCustomBg(randomHexColor())}
                        className="h-5.5 px-1.5 rounded-full text-[9px] font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] inline-flex items-center gap-0.5 cursor-pointer"
                        title="Ngẫu nhiên màu độ sáng nền web"
                      >
                        <Dices className="w-2.5 h-2.5 text-[var(--tbgm-primary)]" />
                        <span>Random</span>
                      </button>
                      {customTheme.customBgHex && (
                        <button
                          type="button"
                          onClick={() => applyCustomBg('')}
                          className="h-5.5 px-1.5 rounded-full text-[9px] font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] cursor-pointer"
                        >
                          Tự động
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label
                      className="relative w-7 h-7 rounded-lg border border-[var(--tbgm-border)] overflow-hidden shrink-0 cursor-pointer shadow-xs"
                      title="Chọn màu độ sáng nền web vô hạn"
                    >
                      <input
                        type="color"
                        value={activeBgHex}
                        onChange={(e) => applyCustomBg(e.target.value)}
                        className="absolute inset-0 w-10 h-10 -top-1.5 -left-1.5 cursor-pointer"
                        aria-label="Chọn màu độ sáng nền web riêng"
                      />
                    </label>
                    <input
                      type="text"
                      value={bgHexInput}
                      onChange={(e) => handleBgHexInputChange(e.target.value)}
                      maxLength={7}
                      spellCheck={false}
                      placeholder="#fff8fa"
                      aria-label="Nhập mã màu HEX độ sáng nền web"
                      className="flex-1 min-w-0 h-7 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-blue-50/90 font-mono-num text-[11px] font-bold uppercase focus:outline-none focus:border-[var(--tbgm-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Sắc màu nền</span>
                        <span className="font-mono-num">{bgHsl.h}°</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={359}
                        value={bgHsl.h}
                        onChange={(e) =>
                          applyCustomBg(
                            hslToHex(
                              Number(e.target.value),
                              Math.max(25, bgHsl.s),
                              bgHsl.l
                            )
                          )
                        }
                        aria-label="Thanh chọn sắc độ màu nền web"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background:
                            'linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Độ sáng web</span>
                        <span className="font-mono-num">{bgHsl.l}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={bgHsl.l}
                        onChange={(e) =>
                          applyCustomBg(
                            hslToHex(bgHsl.h, Math.max(15, bgHsl.s), Number(e.target.value))
                          )
                        }
                        aria-label="Thanh chỉnh màu độ sáng web vô hạn"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, #05050a, ${hslToHex(bgHsl.h, Math.max(35, bgHsl.s), 50)}, #ffffff)`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {customTheme.savedColors.length > 0 && (
                <div className="space-y-1.5 pt-1.5 border-t border-[var(--tbgm-border)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[var(--tbgm-muted)]">
                      Màu đã lưu ({customTheme.savedColors.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto py-0.5">
                    {customTheme.savedColors.map((hex) => {
                      const isActive =
                        customTheme.enabled &&
                        customTheme.primaryHex.toLowerCase() === hex.toLowerCase();
                      return (
                        <div key={hex} className="relative group">
                          <button
                            type="button"
                            onClick={() => applyCustomPrimary(hex)}
                            className={`w-6 h-6 rounded-full border-2 inline-flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                              isActive
                                ? 'border-[var(--tbgm-text)] scale-105'
                                : 'border-white/80 dark:border-blue-300'
                            }`}
                            style={{ backgroundColor: hex }}
                            title={hex.toUpperCase()}
                            aria-label={`Chọn màu giao diện ${hex}`}
                          >
                            {isActive && <Check className="w-3 h-3 text-white drop-shadow" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveSavedColor(hex)}
                            className="w-3.5 h-3.5 rounded-full bg-zinc-900/80 text-white text-[9px] inline-flex items-center justify-center absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                            aria-label={`Xóa màu ${hex}`}
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1.5 pt-1.5 border-t border-[var(--tbgm-border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[var(--tbgm-muted)]">
                    8 Tông Bánh Ngọt
                  </span>
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="text-[10px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>Mặc định</span>
                  </button>
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {(Object.keys(ACCENT_PRESETS) as AccentPresetKey[]).map((key) => {
                    const preset = ACCENT_PRESETS[key];
                    const active = !customTheme.enabled && settings.accent === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectPreset(key)}
                        className={`w-6 h-6 rounded-full border-2 inline-flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                          active
                            ? 'border-[var(--tbgm-text)] scale-105'
                            : 'border-white/80 dark:border-blue-300'
                        }`}
                        style={{ backgroundColor: preset.primary }}
                        title={preset.label}
                        aria-label={`Tông màu ${preset.label}`}
                      >
                        {active && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : activeTab === 'text' ? (
            <div role="tabpanel" className="space-y-2.5">
              <div className="rounded-xl px-2.5 py-2 border border-[var(--tbgm-border)] bg-white/85 dark:bg-blue-50/90 space-y-0.5">
                <div className="flex items-center justify-between text-[9px] font-bold opacity-75">
                  <span>Xem trước chữ & font</span>
                  <span className="font-mono-num uppercase">
                    {customText.enabled ? currentTextHex : 'Mặc định'}
                  </span>
                </div>
                <div
                  className="tbgm-text-color-exempt text-sm font-bold leading-snug truncate"
                  style={{
                    fontFamily: activeFont.cssFamily,
                    color: currentTextHex,
                  }}
                >
                  {activeFont.sampleText}
                </div>
                <div
                  className="tbgm-text-color-exempt text-[11px] leading-snug truncate"
                  style={{
                    fontFamily: activeFont.cssFamily,
                    color: currentTextHex,
                  }}
                >
                  {activeFont.name} — {activeFont.description}
                </div>
              </div>

              <div className="space-y-2 pt-1.5 border-t border-[var(--tbgm-border)]">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold">Màu chữ (16,7 triệu)</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => applyCustomTextColor(randomHexColor())}
                      className="h-6 px-2 rounded-full text-[10px] font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                      title="Chọn ngẫu nhiên một màu chữ mới"
                    >
                      <Dices className="w-2.5 h-2.5 text-[var(--tbgm-primary)]" />
                      <span>Ngẫu nhiên</span>
                    </button>
                    {customText.enabled && (
                      <button
                        type="button"
                        onClick={handleResetTextColor}
                        className="h-6 px-2 rounded-full text-[10px] font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                        title="Trở về màu chữ mặc định"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>Mặc định</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <label
                    className="relative w-8 h-7.5 rounded-lg border border-[var(--tbgm-border)] overflow-hidden shrink-0 cursor-pointer shadow-xs"
                    title="Bấm để mở bảng chọn màu chữ tự do"
                  >
                    <input
                      type="color"
                      value={currentTextHex}
                      onChange={(e) => applyCustomTextColor(e.target.value)}
                      className="absolute inset-0 w-12 h-12 -top-2 -left-2 cursor-pointer"
                      aria-label="Chọn màu chữ web tự do"
                    />
                  </label>

                  <input
                    type="text"
                    value={textHexInput}
                    onChange={(e) => handleTextHexInputChange(e.target.value)}
                    maxLength={7}
                    spellCheck={false}
                    placeholder="#1e40af"
                    aria-label="Nhập mã màu HEX cho chữ"
                    className="flex-1 min-w-0 h-7.5 px-2 rounded-lg border border-[var(--tbgm-border)] bg-white/80 dark:bg-blue-50/90 font-mono-num text-[11px] font-bold uppercase focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />

                  <button
                    type="button"
                    onClick={handleSaveCurrentTextColor}
                    className="h-7.5 px-2 rounded-lg text-[11px] font-bold bakery-btn-primary inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                    title="Lưu màu chữ này vào bảng màu chữ riêng"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Lưu</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div>
                    <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                      <span>Sắc độ chữ (Hue)</span>
                      <span className="font-mono-num">{textHsl.h}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={textHsl.h}
                      onChange={(e) =>
                        applyCustomTextColor(
                          hslToHex(
                            Number(e.target.value),
                            Math.max(40, textHsl.s),
                            Math.min(60, Math.max(25, textHsl.l))
                          )
                        )
                      }
                      aria-label="Thanh chọn sắc độ màu chữ"
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Độ tươi</span>
                        <span className="font-mono-num">{textHsl.s}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={textHsl.s}
                        onChange={(e) =>
                          applyCustomTextColor(
                            hslToHex(textHsl.h, Number(e.target.value), textHsl.l)
                          )
                        }
                        aria-label="Độ bão hòa màu chữ"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, ${hslToHex(textHsl.h, 0, 42)}, ${hslToHex(textHsl.h, 100, 42)})`,
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Màu độ sáng chữ</span>
                        <span className="font-mono-num">{textHsl.l}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={textHsl.l}
                        onChange={(e) =>
                          applyCustomTextColor(
                            hslToHex(textHsl.h, textHsl.s, Number(e.target.value))
                          )
                        }
                        aria-label="Màu độ sáng chữ vô hạn"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, #000000, ${hslToHex(textHsl.h, textHsl.s, 50)}, #ffffff)`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {customText.savedTextColors.length > 0 && (
                  <div className="space-y-1 pt-0.5">
                    <span className="text-[10px] font-bold text-[var(--tbgm-muted)]">
                      Màu chữ đã lưu ({customText.savedTextColors.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-14 overflow-y-auto py-0.5">
                      {customText.savedTextColors.map((hex) => {
                        const isActive =
                          customText.enabled &&
                          currentTextHex.toLowerCase() === hex.toLowerCase();
                        return (
                          <div key={hex} className="relative group">
                            <button
                              type="button"
                              onClick={() => applyCustomTextColor(hex)}
                              className={`w-6 h-6 rounded-full border-2 inline-flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                                isActive
                                  ? 'border-[var(--tbgm-primary)] scale-105 ring-1 ring-[var(--tbgm-primary)]/40'
                                  : 'border-white/80 dark:border-blue-300'
                              }`}
                              style={{ backgroundColor: hex }}
                              title={hex.toUpperCase()}
                              aria-label={`Chọn màu chữ ${hex}`}
                            >
                              {isActive && <Check className="w-3 h-3 text-white drop-shadow" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSavedTextColor(hex)}
                              className="w-3.5 h-3.5 rounded-full bg-zinc-900/80 text-white text-[9px] inline-flex items-center justify-center absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                              aria-label={`Xóa màu chữ ${hex}`}
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 pt-1.5 border-t border-[var(--tbgm-border)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold">
                    Kho Font Chữ ({WEB_FONTS.length} font)
                  </span>
                  {activeFont.id !== DEFAULT_WEB_FONT_ID && (
                    <button
                      type="button"
                      onClick={() => handleSelectFont(DEFAULT_WEB_FONT_ID)}
                      className="text-[10px] font-bold text-[var(--tbgm-muted)] hover:text-[var(--tbgm-primary)] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      <span>Quicksand</span>
                    </button>
                  )}
                </div>

                <div
                  role="radiogroup"
                  aria-label="Chọn font chữ toàn website"
                  className="max-h-40 overflow-y-auto rounded-xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-blue-50/90 divide-y divide-[var(--tbgm-border)]/70"
                >
                  {WEB_FONTS.map((font) => {
                    const selected = activeFont.id === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectFont(font.id)}
                        className={`w-full px-2.5 py-1.5 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-rose-50/90 dark:bg-blue-100/90'
                            : 'hover:bg-rose-50/45 dark:hover:bg-blue-100/50'
                        }`}
                      >
                        <div className="min-w-0 flex-1 leading-snug">
                          <span
                            className="text-[12px] font-semibold block"
                            style={{ fontFamily: font.cssFamily }}
                          >
                            🔤 {font.name} ({font.description})
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 rounded-full border-2 inline-flex items-center justify-center shrink-0 transition-colors ${
                            selected
                              ? 'border-[var(--tbgm-primary)]'
                              : 'border-zinc-400 dark:border-blue-500'
                          }`}
                        >
                          {selected && (
                            <span className="w-2 h-2 rounded-full bg-[var(--tbgm-primary)]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div role="tabpanel" className="space-y-2.5 pt-1 border-t border-[var(--tbgm-border)]">
              <div className="flex items-center justify-between gap-2 rounded-xl p-2.5 border border-[var(--tbgm-border)] bg-white/85 dark:bg-blue-50/90">
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-[var(--tbgm-text)] flex items-center gap-1 truncate">
                    <Wand2 className="w-3 h-3 text-[var(--tbgm-primary)] shrink-0" />
                    <span>{activeWeather.emoji} {activeWeather.name}</span>
                  </div>
                  <div className="text-[10px] text-[var(--tbgm-muted)] tabular-nums mt-0.5">
                    {clockLabel} · {weatherPrefs.mode === 'auto' ? 'Tự động theo giờ' : 'Tùy chọn'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleWeatherEnabled}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    weatherPrefs.enabled
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                      : 'bg-white/80 dark:bg-black/25 text-[var(--tbgm-muted)] border-[var(--tbgm-border)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  {weatherPrefs.enabled ? 'Đang bật' : 'Đang tắt'}
                </button>
              </div>

              <p className="text-[10px] text-[var(--tbgm-muted)] leading-snug px-0.5">
                {activeWeather.poeticHint}
              </p>

              <div className="space-y-1.5 pt-1.5 border-t border-[var(--tbgm-border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold">Hiệu ứng toàn tiệm</span>
                  <button
                    type="button"
                    onClick={() => handleSelectWeatherMode('auto')}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                      weatherPrefs.mode === 'auto' && weatherPrefs.enabled
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                        : 'bg-white/75 dark:bg-black/20 text-[var(--tbgm-text)] border-[var(--tbgm-border)] hover:border-rose-300'
                    }`}
                  >
                    Tự động theo giờ
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {MAGIC_WEATHER_LIST.map((item) => {
                    const isSelected = weatherPrefs.enabled && weatherPrefs.mode === item.id;
                    const isAutoActive =
                      weatherPrefs.enabled &&
                      weatherPrefs.mode === 'auto' &&
                      realTimeWeatherId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectWeatherMode(item.id)}
                        className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-left border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[var(--tbgm-primary)] bg-rose-50/90 dark:bg-rose-950/40 text-[var(--tbgm-text)]'
                            : isAutoActive
                              ? 'border-amber-300/90 bg-amber-50/70 dark:bg-amber-950/30 text-[var(--tbgm-text)]'
                              : 'border-[var(--tbgm-border)] bg-white/70 dark:bg-black/20 text-[var(--tbgm-text)] hover:border-rose-300'
                        }`}
                      >
                        <span className="text-sm leading-none shrink-0">{item.emoji}</span>
                        <span className="min-w-0">
                          <span className="block text-[11px] font-bold leading-tight truncate">
                            {item.shortName}
                          </span>
                          <span className="block text-[9px] text-[var(--tbgm-muted)] tabular-nums mt-0.5">
                            {item.timeRangeLabel}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1 pt-1.5 border-t border-[var(--tbgm-border)]">
                <span className="block text-[11px] font-bold">Mật độ hạt lung linh</span>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border border-[var(--tbgm-border)] bg-black/[0.03] dark:bg-blue-50/75">
                  {WEATHER_INTENSITY_OPTIONS.map((opt) => {
                    const active = weatherPrefs.intensity === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectWeatherIntensity(opt.id)}
                        className={`h-6.5 px-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                            : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl p-2 border border-[var(--tbgm-border)] bg-white/85 dark:bg-blue-50/90">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--tbgm-text)] truncate">
                    🔔 Chuông Giáng Sinh nút bấm
                  </div>
                  <div className="text-[9px] text-[var(--tbgm-muted)]">
                    Âm thanh leng keng khi chạm nút
                  </div>
                </div>
                <button
                  type="button"
                  data-no-christmas-bell="true"
                  onClick={() => {
                    const nextVal = settings.christmasBellEnabled === false;
                    updateSettings((p) => ({ ...p, christmasBellEnabled: nextVal }));
                    if (nextVal) {
                      bakeryAudio.playChristmasButtonBell('festive', { force: true });
                    }
                    pushToast(
                      nextVal
                        ? '🔔 Đã bật chuông Giáng Sinh cho các nút bấm!'
                        : '🔕 Đã tắt chuông Giáng Sinh nút bấm.',
                      'info'
                    );
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    settings.christmasBellEnabled !== false
                      ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                      : 'bg-white/80 dark:bg-black/25 text-[var(--tbgm-muted)] border-[var(--tbgm-border)] hover:text-[var(--tbgm-text)]'
                  }`}
                >
                  {settings.christmasBellEnabled !== false ? 'Đang bật' : 'Đang tắt'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
