import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Dices,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Sun,
  Type,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { ACCENT_PRESETS } from '../data/presets';
import { DEFAULT_WEB_FONT_ID, getWebFontById, WEB_FONTS } from '../data/fonts';
import {
  hexToHsl,
  hslToHex,
  normalizeHex,
  randomHexColor,
} from '../utils/colorTheme';
import type { AccentPresetKey } from '../types';

type PaletteTab = 'interface' | 'text';

const DEFAULT_CUSTOM_TEXT = {
  enabled: false,
  textHex: '#1e40af',
  savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
  fontId: DEFAULT_WEB_FONT_ID,
};

export const ThemePalettePopover: React.FC = () => {
  const { settings, updateSettings, pushToast } = useBakery();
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

  const [hexInput, setHexInput] = useState(currentHex);
  const [textHexInput, setTextHexInput] = useState(currentTextHex);

  useEffect(() => {
    setHexInput(currentHex);
  }, [currentHex]);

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

  return (
    <div ref={containerRef} className="relative">
      {/* Compact Light/Dark Mode Icon Button (opens unlimited Interface & Text/Font palette) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors cursor-pointer ${
          open
            ? 'border-[var(--tbgm-primary)] bg-rose-50 dark:bg-blue-50/90 text-[var(--tbgm-primary)]'
            : 'border-[var(--tbgm-border)] bg-white/75 dark:bg-blue-50/85 text-[var(--tbgm-text)] hover:border-[var(--tbgm-primary)]'
        }`}
        aria-label="Chế độ sáng tối, bảng màu giao diện và bảng màu chữ"
        aria-expanded={open}
        title="Bảng màu giao diện, màu chữ & font chữ không giới hạn"
      >
        {settings.theme === 'light' ? (
          <Moon className="w-3.5 h-3.5" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-500" />
        )}
        {(customTheme.enabled || customText.enabled) && (
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white dark:border-blue-900"
            style={{
              backgroundColor: customText.enabled ? currentTextHex : customTheme.primaryHex,
            }}
          />
        )}
      </button>

      {/* Compact Dropdown Popover with 2 Completely Separate Tabs */}
      {open && (
        <div
          role="dialog"
          aria-label="Bảng màu giao diện, màu chữ và font chữ không giới hạn"
          className="fixed sm:absolute right-2.5 sm:right-0 top-13 sm:top-10 z-50 w-[min(288px,calc(100vw-2.5rem))] max-h-[66vh] overflow-y-auto rounded-2xl bakery-card border border-[var(--tbgm-border)] p-3 shadow-xl space-y-2.5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 font-display font-bold text-xs">
              <Palette className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>Bảng Màu & Font Chữ</span>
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

          {/* Light / Dark Mode Switch */}
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl border border-[var(--tbgm-border)] bg-black/[0.03] dark:bg-blue-50/75">
            <button
              type="button"
              onClick={() => updateSettings((p) => ({ ...p, theme: 'light' }))}
              className={`h-7 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Sun className="w-3 h-3" />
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
              <Moon className="w-3 h-3" />
              <span>Tối</span>
            </button>
          </div>

          {/* TWO COMPLETELY SEPARATE TABS: (1) Màu Giao Diện | (2) Màu Chữ & Font */}
          <div
            role="tablist"
            aria-label="Phân mục tùy biến giao diện"
            className="grid grid-cols-2 gap-1 p-0.5 rounded-xl border border-[var(--tbgm-border)] bg-white/75 dark:bg-blue-50/85"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'interface'}
              onClick={() => setActiveTab('interface')}
              className={`h-7 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'interface'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Palette className="w-3 h-3 shrink-0" />
              <span>Màu Giao Diện</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              onClick={() => setActiveTab('text')}
              className={`h-7 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activeTab === 'text'
                  ? 'bg-[var(--tbgm-primary)] text-white shadow-xs'
                  : 'text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)]'
              }`}
            >
              <Type className="w-3 h-3 shrink-0" />
              <span>Màu Chữ & Font</span>
            </button>
          </div>

          {/* ================================================================
              TAB 1: BẢNG MÀU GIAO DIỆN WEB KHÔNG GIỚI HẠN
             ================================================================ */}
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

                {/* Native full color wheel + HEX input + Save button */}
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

                {/* 360° Rainbow Hue Slider */}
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
                        min={10}
                        max={100}
                        value={hsl.s}
                        onChange={(e) =>
                          applyCustomPrimary(hslToHex(hsl.h, Number(e.target.value), hsl.l))
                        }
                        aria-label="Độ bão hòa màu giao diện"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, ${hslToHex(hsl.h, 10, 50)}, ${hslToHex(hsl.h, 100, 50)})`,
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-semibold text-[var(--tbgm-muted)] mb-0.5">
                        <span>Độ sáng</span>
                        <span className="font-mono-num">{hsl.l}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={75}
                        value={Math.min(75, Math.max(20, hsl.l))}
                        onChange={(e) =>
                          applyCustomPrimary(hslToHex(hsl.h, hsl.s, Number(e.target.value)))
                        }
                        aria-label="Độ sáng màu giao diện"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, ${hslToHex(hsl.h, hsl.s, 20)}, ${hslToHex(hsl.h, hsl.s, 52)}, ${hslToHex(hsl.h, hsl.s, 75)})`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Optional Custom Background Color */}
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--tbgm-border)]">
                  <div className="text-[11px] font-bold">Màu nền web riêng</div>
                  <div className="flex items-center gap-1.5">
                    <label
                      className="relative w-6 h-6 rounded-md border border-[var(--tbgm-border)] overflow-hidden cursor-pointer"
                      title="Chọn màu nền web tùy thích"
                    >
                      <input
                        type="color"
                        value={
                          customTheme.customBgHex ||
                          (settings.theme === 'dark' ? '#141c30' : '#fff8fa')
                        }
                        onChange={(e) => applyCustomBg(e.target.value)}
                        className="absolute inset-0 w-9 h-9 -top-1.5 -left-1.5 cursor-pointer"
                        aria-label="Chọn màu nền web riêng"
                      />
                    </label>
                    {customTheme.customBgHex && (
                      <button
                        type="button"
                        onClick={() => applyCustomBg('')}
                        className="h-6 px-1.5 rounded-md text-[10px] font-bold border border-[var(--tbgm-border)] hover:border-[var(--tbgm-primary)] cursor-pointer"
                      >
                        Tự động
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Unlimited Saved Interface Swatches */}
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

              {/* 8 Quick Bakery Presets + Reset */}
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
          ) : (
            /* ================================================================
               TAB 2: BẢNG MÀU CHỮ KHÔNG GIỚI HẠN RIÊNG & 18 FONT CHỮ XINH XẮN
               ================================================================ */
            <div role="tabpanel" className="space-y-2.5">
              {/* Compact Live Typography & Color Preview */}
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

              {/* Unlimited Free Spectrum Text Color Picker */}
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

                {/* Native full color wheel + HEX input + Save button */}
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

                {/* 360° Rainbow Hue + Saturation + Lightness Sliders for Text Color */}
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
                        <span>Độ sáng</span>
                        <span className="font-mono-num">{textHsl.l}%</span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={92}
                        value={Math.min(92, Math.max(5, textHsl.l))}
                        onChange={(e) =>
                          applyCustomTextColor(
                            hslToHex(textHsl.h, textHsl.s, Number(e.target.value))
                          )
                        }
                        aria-label="Độ sáng màu chữ"
                        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, ${hslToHex(textHsl.h, textHsl.s, 8)}, ${hslToHex(textHsl.h, textHsl.s, 45)}, ${hslToHex(textHsl.h, textHsl.s, 90)})`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Saved Custom Text Color Swatches */}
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

              {/* 18 Cute Vietnamese-Supported Web Fonts Radio Selector */}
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
          )}
        </div>
      )}
    </div>
  );
};
