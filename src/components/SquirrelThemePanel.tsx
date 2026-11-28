import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Dices,
  Lock,
  Moon,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Type,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import {
  resolveSquirrelThemes,
  SQUIRREL_THEMES,
  type SquirrelThemeDefinition,
} from '../data/squirrelThemes';
import { ACCENT_PRESETS } from '../data/presets';
import { DEFAULT_WEB_FONT_ID, getWebFontById, WEB_FONTS } from '../data/fonts';
import { SquirrelThemeIcon } from './SquirrelThemeIcon';
import { THEME_ROOM_BG_PATH } from './KuromiFaceLogo';
import { hexToHsl, hslToHex, normalizeHex, randomHexColor } from '../utils/colorTheme';
import type { SquirrelAccessoryType, SquirrelThemeCustomItem } from '../types';

const DEFAULT_CUSTOM_TEXT_PALETTE = {
  enabled: false,
  textHex: '#1e40af',
  savedTextColors: ['#1e40af', '#d93b68', '#6d28d9', '#0f766e', '#b45309', '#3d222c'],
  fontId: DEFAULT_WEB_FONT_ID,
};

const ACCESSORY_OPTIONS: Array<{ value: SquirrelAccessoryType; label: string }> = [
  { value: 'bell', label: '🔔 Chuông vàng' },
  { value: 'bow', label: '🎀 Nơ xinh' },
  { value: 'crown', label: '👑 Vương miện' },
  { value: 'headphones', label: '🎧 Tai nghe' },
  { value: 'stars', label: '✨ Ngôi sao' },
  { value: 'bubble', label: '🫧 Bong bóng' },
  { value: 'duo', label: '🐿️ Đôi sóc' },
  { value: 'lantern', label: '🏮 Đèn lồng' },
  { value: 'monocle', label: '🧐 Kính cổ điển' },
  { value: 'bunny', label: '🐰 Tai thỏ' },
  { value: 'beret', label: '🎨 Mũ nồi' },
  { value: 'sunglasses', label: '🕶️ Kính râm' },
];

const CardBackdropPattern: React.FC<{
  pattern: SquirrelThemeDefinition['cardPattern'];
  glow: string;
}> = ({ pattern, glow }) => {
  if (pattern === 'stars') {
    return (
      <div className="pointer-events-none absolute inset-0 opacity-35" aria-hidden="true">
        <span className="absolute top-4 right-5 w-1 h-1 rounded-full" style={{ backgroundColor: glow }} />
        <span className="absolute top-9 left-5 w-0.5 h-0.5 rounded-full bg-white" />
        <span className="absolute bottom-9 right-4 w-1 h-1 rounded-full" style={{ backgroundColor: glow }} />
        <span className="absolute bottom-12 left-6 w-0.5 h-0.5 rounded-full bg-white" />
      </div>
    );
  }
  if (pattern === 'bubbles') {
    return (
      <div className="pointer-events-none absolute inset-0 opacity-25" aria-hidden="true">
        <span className="absolute -top-3 -right-3 w-12 h-12 rounded-full border" style={{ borderColor: glow }} />
        <span className="absolute bottom-6 -left-2 w-8 h-8 rounded-full border" style={{ borderColor: glow }} />
      </div>
    );
  }
  if (pattern === 'newspaper') {
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 7px, rgba(232,213,181,0.35) 7px, rgba(232,213,181,0.35) 8px)',
        }}
        aria-hidden="true"
      />
    );
  }
  if (pattern === 'pixel') {
    return (
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'radial-gradient(rgba(249,168,212,0.5) 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}
        aria-hidden="true"
      />
    );
  }
  return (
    <div
      className="pointer-events-none absolute inset-0 opacity-20"
      style={{
        background: `radial-gradient(circle at 75% 22%, ${glow}44 0%, transparent 58%)`,
      }}
      aria-hidden="true"
    />
  );
};

export const SquirrelThemePanel: React.FC = () => {
  const { settings, updateSettings, isAdmin, pushToast } = useBakery();

  const [adminView, setAdminView] = useState<'grid' | 'editor'>('grid');
  const [editingThemeId, setEditingThemeId] = useState<string>('vang-gold');
  const [creatingCustomTheme, setCreatingCustomTheme] = useState(false);

  const [paletteExpanded, setPaletteExpanded] = useState(false);
  const [paletteTab, setPaletteTab] = useState<'text' | 'interface'>('text');

  const [draftName, setDraftName] = useState('');
  const [draftPrimary, setDraftPrimary] = useState('#c88f29');
  const [draftBg, setDraftBg] = useState('#fff9ed');
  const [draftDot1, setDraftDot1] = useState('#f8e38c');
  const [draftDot2, setDraftDot2] = useState('#b7892f');
  const [draftMode, setDraftMode] = useState<'dark' | 'light'>('light');
  const [draftAccessory, setDraftAccessory] = useState<SquirrelAccessoryType>('bell');

  // Unlimited Color Palette & Text/Font derived values
  const customTheme = settings.customTheme || {
    enabled: false,
    primaryHex: '#d93b68',
    customBgHex: '',
    savedColors: [],
  };
  const customText = {
    ...DEFAULT_CUSTOM_TEXT_PALETTE,
    ...(settings.customText || {}),
    savedTextColors: Array.isArray(settings.customText?.savedTextColors)
      ? settings.customText.savedTextColors
      : DEFAULT_CUSTOM_TEXT_PALETTE.savedTextColors,
  };
  const activeAccentPreset = ACCENT_PRESETS[settings.accent] || ACCENT_PRESETS.strawberry;
  const currentPrimaryHex = customTheme.enabled
    ? customTheme.primaryHex
    : activeAccentPreset.primary;
  const primaryHsl = hexToHsl(currentPrimaryHex);

  const fallbackTextHex =
    settings.theme === 'dark' ? '#1e40af' : activeAccentPreset.textLight;
  const currentTextHex = customText.enabled
    ? normalizeHex(customText.textHex) || fallbackTextHex
    : fallbackTextHex;
  const textHsl = hexToHsl(currentTextHex);
  const activeFont = getWebFontById(customText.fontId);

  const [textHexInput, setTextHexInput] = useState(currentTextHex);
  const [primaryHexInput, setPrimaryHexInput] = useState(currentPrimaryHex);

  useEffect(() => {
    setTextHexInput(currentTextHex);
  }, [currentTextHex]);

  useEffect(() => {
    setPrimaryHexInput(currentPrimaryHex);
  }, [currentPrimaryHex]);

  const applyCustomTextColor = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT_PALETTE;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT_PALETTE,
          ...prevText,
          enabled: true,
          textHex: normalized,
        },
      };
    });
  };

  const handleSaveTextColor = () => {
    const normalized = normalizeHex(currentTextHex);
    if (!normalized) return;
    if (customText.savedTextColors.some((c) => c.toLowerCase() === normalized.toLowerCase())) {
      pushToast('Màu chữ này đã có trong bảng màu của bạn rồi ♡', 'info');
      return;
    }
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT_PALETTE;
      const list = Array.isArray(prevText.savedTextColors)
        ? prevText.savedTextColors
        : DEFAULT_CUSTOM_TEXT_PALETTE.savedTextColors;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT_PALETTE,
          ...prevText,
          enabled: true,
          textHex: normalized,
          savedTextColors: [normalized, ...list],
        },
      };
    });
    pushToast(`Đã lưu màu chữ ${normalized.toUpperCase()}! 🔤`, 'sparkle');
  };

  const handleRemoveSavedTextColor = (hex: string) => {
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT_PALETTE;
      const list = Array.isArray(prevText.savedTextColors)
        ? prevText.savedTextColors
        : DEFAULT_CUSTOM_TEXT_PALETTE.savedTextColors;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT_PALETTE,
          ...prevText,
          savedTextColors: list.filter((c) => c !== hex),
        },
      };
    });
  };

  const handleResetTextColor = () => {
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT_PALETTE;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT_PALETTE,
          ...prevText,
          enabled: false,
        },
      };
    });
    pushToast('Đã đặt lại màu chữ mặc định ✨', 'info');
  };

  const handleSelectFont = (fontId: string) => {
    const chosen = getWebFontById(fontId);
    updateSettings((prev) => {
      const prevText = prev.customText || DEFAULT_CUSTOM_TEXT_PALETTE;
      return {
        ...prev,
        customText: {
          ...DEFAULT_CUSTOM_TEXT_PALETTE,
          ...prevText,
          fontId: chosen.id,
        },
      };
    });
    pushToast(`Đã đổi font chữ toàn web sang ${chosen.name}! 🔤`, 'sparkle');
  };

  const applyCustomPrimaryHex = (hex: string) => {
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

  const applyCustomBgHex = (hex: string) => {
    const normalized = normalizeHex(hex);
    updateSettings((prev) => ({
      ...prev,
      customTheme: {
        ...prev.customTheme,
        enabled: true,
        primaryHex: prev.customTheme.enabled ? prev.customTheme.primaryHex : currentPrimaryHex,
        customBgHex: normalized || '',
      },
    }));
  };

  const handleSavePrimaryColor = () => {
    const normalized = normalizeHex(currentPrimaryHex);
    if (!normalized) return;
    if (customTheme.savedColors.some((c) => c.toLowerCase() === normalized.toLowerCase())) {
      pushToast('Màu giao diện này đã có trong bảng màu rồi ♡', 'info');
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
    pushToast(`Đã lưu màu giao diện ${normalized.toUpperCase()}! 🎨`, 'sparkle');
  };

  // Lock editor permanently if Admin logs out
  useEffect(() => {
    if (!isAdmin) {
      setAdminView('grid');
      setCreatingCustomTheme(false);
    }
  }, [isAdmin]);

  const resolvedThemes = useMemo(
    () =>
      resolveSquirrelThemes(
        settings.squirrelThemeOverrides,
        settings.customSquirrelThemes
      ),
    [settings.squirrelThemeOverrides, settings.customSquirrelThemes]
  );

  const activeSquirrelId = settings.activeSquirrelThemeId || 'vang-gold';
  const activeSquirrelTheme =
    resolvedThemes.find((t) => t.id === activeSquirrelId) || resolvedThemes[0];

  const loadThemeIntoEditor = (theme: SquirrelThemeDefinition) => {
    setEditingThemeId(theme.id);
    setCreatingCustomTheme(false);
    setDraftName(theme.name);
    setDraftPrimary(theme.primaryHex);
    setDraftBg(theme.customBgHex || (theme.themeMode === 'dark' ? '#141c30' : '#fff8fa'));
    setDraftDot1(theme.dotColors[0]);
    setDraftDot2(theme.dotColors[1]);
    setDraftMode(theme.themeMode);
    setDraftAccessory(theme.accessory);
  };

  const handleSelectSquirrelTheme = (theme: SquirrelThemeDefinition) => {
    updateSettings((prev) => ({
      ...prev,
      activeSquirrelThemeId: theme.id,
      theme: theme.themeMode,
      customTheme: {
        ...prev.customTheme,
        enabled: true,
        primaryHex: theme.primaryHex,
        customBgHex: theme.customBgHex,
      },
    }));
    pushToast(`Đã chọn chủ đề "${theme.name}" ✨`, 'sparkle');
  };

  // STRICTLY ADMIN-ONLY HANDLERS
  const openAdminEditorFor = (theme?: SquirrelThemeDefinition) => {
    if (!isAdmin) return;
    loadThemeIntoEditor(theme || activeSquirrelTheme);
    setAdminView('editor');
  };

  const startCreateCustomSquirrelTheme = () => {
    if (!isAdmin) return;
    setCreatingCustomTheme(true);
    setEditingThemeId('');
    setDraftName('Sóc Mới');
    setDraftPrimary('#d93b68');
    setDraftBg('#fff8fa');
    setDraftDot1('#ffd6e7');
    setDraftDot2('#d93b68');
    setDraftMode('light');
    setDraftAccessory('crown');
    setAdminView('editor');
  };

  const handleSaveSquirrelThemeEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanName = draftName.trim() || 'Sóc Tùy Chỉnh';
    const cleanPrimary = normalizeHex(draftPrimary) || '#d93b68';
    const cleanBg = normalizeHex(draftBg) || (draftMode === 'dark' ? '#141c30' : '#fff8fa');
    const cleanDot1 = normalizeHex(draftDot1) || cleanPrimary;
    const cleanDot2 = normalizeHex(draftDot2) || cleanPrimary;

    if (creatingCustomTheme) {
      const newId = `soc-custom-${Date.now()}`;
      const newItem: SquirrelThemeCustomItem = {
        id: newId,
        name: cleanName.slice(0, 28),
        dotColors: [cleanDot1, cleanDot2],
        primaryHex: cleanPrimary,
        customBgHex: cleanBg,
        themeMode: draftMode,
        accessory: draftAccessory,
      };
      const ok = updateSettings(
        (prev) => ({
          ...prev,
          activeSquirrelThemeId: newId,
          theme: draftMode,
          customSquirrelThemes: [...(prev.customSquirrelThemes || []), newItem],
          customTheme: {
            ...prev.customTheme,
            enabled: true,
            primaryHex: cleanPrimary,
            customBgHex: cleanBg,
          },
        }),
        true
      );
      if (ok) {
        setCreatingCustomTheme(false);
        setEditingThemeId(newId);
        setAdminView('grid');
        pushToast(`Đã tạo chủ đề Sóc "${cleanName}" mới! 🐿️✨`, 'sparkle');
      }
      return;
    }

    const isBuiltin = SQUIRREL_THEMES.some((t) => t.id === editingThemeId);
    const ok = updateSettings((prev) => {
      if (isBuiltin) {
        return {
          ...prev,
          activeSquirrelThemeId: editingThemeId,
          theme: draftMode,
          squirrelThemeOverrides: {
            ...(prev.squirrelThemeOverrides || {}),
            [editingThemeId]: {
              name: cleanName.slice(0, 28),
              primaryHex: cleanPrimary,
              customBgHex: cleanBg,
              dotColors: [cleanDot1, cleanDot2],
              themeMode: draftMode,
            },
          },
          customTheme: {
            ...prev.customTheme,
            enabled: true,
            primaryHex: cleanPrimary,
            customBgHex: cleanBg,
          },
        };
      }
      return {
        ...prev,
        activeSquirrelThemeId: editingThemeId,
        theme: draftMode,
        customSquirrelThemes: (prev.customSquirrelThemes || []).map((item) =>
          item.id === editingThemeId
            ? {
                ...item,
                name: cleanName.slice(0, 28),
                primaryHex: cleanPrimary,
                customBgHex: cleanBg,
                dotColors: [cleanDot1, cleanDot2],
                themeMode: draftMode,
                accessory: draftAccessory,
              }
            : item
        ),
        customTheme: {
          ...prev.customTheme,
          enabled: true,
          primaryHex: cleanPrimary,
          customBgHex: cleanBg,
        },
      };
    }, true);

    if (ok) {
      setAdminView('grid');
      pushToast(`Đã lưu chỉnh sửa theme "${cleanName}" (Chỉ Chủ Tiệm)! 🐿️`, 'sparkle');
    }
  };

  const handleResetSquirrelOverride = (id: string) => {
    if (!isAdmin) return;
    const base = SQUIRREL_THEMES.find((t) => t.id === id);
    if (!base) return;
    updateSettings((prev) => {
      const nextOverrides = { ...(prev.squirrelThemeOverrides || {}) };
      delete nextOverrides[id];
      return {
        ...prev,
        squirrelThemeOverrides: nextOverrides,
        theme: base.themeMode,
        customTheme: {
          ...prev.customTheme,
          enabled: true,
          primaryHex: base.primaryHex,
          customBgHex: base.customBgHex,
        },
      };
    }, true);
    loadThemeIntoEditor(base);
    pushToast(`Đã khôi phục theme "${base.name}" về mặc định!`, 'info');
  };

  const handleDeleteCustomSquirrelTheme = (id: string) => {
    if (!isAdmin) return;
    updateSettings(
      (prev) => ({
        ...prev,
        activeSquirrelThemeId:
          prev.activeSquirrelThemeId === id ? 'vang-gold' : prev.activeSquirrelThemeId,
        customSquirrelThemes: (prev.customSquirrelThemes || []).filter((t) => t.id !== id),
      }),
      true
    );
    setAdminView('grid');
    pushToast('Đã xóa theme Sóc tùy chỉnh.', 'info');
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-transparent text-[#2e1e4b] p-3.5 sm:p-4 tbgm-surface-keep-colors shadow-lg">
      {/* Clear Bright Theme Background for Chọn Theme */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-100 brightness-105 saturate-105"
        style={{ backgroundImage: `url('${THEME_ROOM_BG_PATH}')` }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-purple-950/15"
        aria-hidden="true"
      />
      <div className="relative z-10 space-y-3">
        {/* Bright Frosted Lavender Header Row */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/90 backdrop-blur-md border border-purple-200/85 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            {isAdmin && adminView === 'editor' && (
              <button
                type="button"
                onClick={() => setAdminView('grid')}
                className="w-7 h-7 rounded-lg bg-purple-100 hover:bg-purple-200 inline-flex items-center justify-center cursor-pointer text-[#4c1d95] shrink-0"
                aria-label="Quay lại Chọn Theme"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h3
              className="font-display font-bold text-base tracking-tight truncate"
              style={{ color: '#4c1d95' }}
            >
              {isAdmin && adminView === 'editor' ? 'Chỉnh sửa Theme (Only Admin)' : 'Chọn Theme'}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* STRICTLY ADMIN-ONLY: Edit Theme button is NEVER rendered for guests */}
            {isAdmin && adminView === 'grid' && (
              <button
                type="button"
                onClick={() => openAdminEditorFor(activeSquirrelTheme)}
                className="h-7 px-2.5 rounded-xl bg-purple-100/90 hover:bg-purple-200 border border-purple-300/85 text-[#5b21b6] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                title="Chỉnh sửa Theme (Khóa vĩnh viễn chỉ riêng Chủ Tiệm thấy)"
              >
                <Pencil className="w-3 h-3 shrink-0" />
                <span>Chỉnh sửa</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                updateSettings((p) => ({
                  ...p,
                  theme: p.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              className="w-7 h-7 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[#4c1d95] inline-flex items-center justify-center cursor-pointer transition-colors"
              title={settings.theme === 'dark' ? 'Đổi sang Sáng' : 'Đổi sang Tối'}
              aria-label="Đổi chế độ Sáng hoặc Tối"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-600" />
              )}
            </button>
          </div>
        </div>

        {/* INSTANT UNLIMITED COLOR PALETTE & TEXT COLOR BAR (Available right inside Chọn Theme) */}
        {!(isAdmin && adminView === 'editor') && (
          <div className="rounded-2xl bg-white/92 backdrop-blur-md border border-purple-200/90 p-2.5 sm:p-3 shadow-sm space-y-2.5">
            {/* Instant 1-Row Quick Text Color Picker */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <label
                  className="relative w-7 h-7 rounded-lg border-2 border-purple-300 overflow-hidden shrink-0 cursor-pointer shadow-xs"
                  title="Chạm để chọn màu chữ từ bảng 16,7 triệu màu"
                >
                  <input
                    type="color"
                    value={currentTextHex}
                    onChange={(e) => applyCustomTextColor(e.target.value)}
                    className="absolute inset-0 w-10 h-10 -top-1.5 -left-1.5 cursor-pointer"
                    aria-label="Chọn nhanh màu chữ không giới hạn"
                  />
                </label>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-[#3b1d68] leading-tight">
                    Màu chữ nhanh (16,7 triệu màu)
                  </div>
                  <div className="text-[10px] font-semibold text-[#6d28d9] leading-tight truncate">
                    Đang dùng: {customText.enabled ? currentTextHex.toUpperCase() : 'Mặc định'} ·{' '}
                    {activeFont.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="text"
                  value={textHexInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTextHexInput(val);
                    const normalized = normalizeHex(val);
                    if (normalized) applyCustomTextColor(normalized);
                  }}
                  maxLength={7}
                  spellCheck={false}
                  aria-label="Nhập mã HEX màu chữ"
                  className="w-[70px] h-7 px-1.5 rounded-lg border border-purple-200 bg-purple-50/70 font-mono-num text-[11px] font-bold uppercase text-[#2e1e4b] outline-none focus:border-purple-400"
                />
                <button
                  type="button"
                  onClick={() => applyCustomTextColor(randomHexColor())}
                  className="h-7 px-2 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5b21b6] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  title="Đổi ngẫu nhiên màu chữ"
                >
                  <Dices className="w-3 h-3 shrink-0" />
                </button>
                {customText.enabled && (
                  <button
                    type="button"
                    onClick={handleResetTextColor}
                    className="h-7 px-2 rounded-lg border border-purple-200 bg-white hover:bg-purple-50 text-[#4c1d95] text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                    title="Khôi phục màu chữ mặc định"
                  >
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>Gốc</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaletteExpanded((v) => !v)}
                  className={`h-7 px-2.5 rounded-lg text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    paletteExpanded
                      ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-xs'
                      : 'bg-purple-100 hover:bg-purple-200 text-[#4c1d95]'
                  }`}
                >
                  <Palette className="w-3 h-3 shrink-0" />
                  <span>Bảng màu</span>
                  {paletteExpanded ? (
                    <ChevronUp className="w-3 h-3 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3 h-3 shrink-0" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick Saved Text Swatches (1-tap fix text color) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {customText.savedTextColors.map((hex) => {
                const isSelected =
                  customText.enabled && currentTextHex.toLowerCase() === hex.toLowerCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => applyCustomTextColor(hex)}
                    className={`w-5.5 h-5.5 rounded-full border-2 inline-flex items-center justify-center transition-transform hover:scale-110 cursor-pointer ${
                      isSelected
                        ? 'border-[#4c1d95] scale-110 ring-2 ring-purple-300'
                        : 'border-purple-200'
                    }`}
                    style={{ backgroundColor: hex }}
                    title={`Đổi màu chữ sang ${hex.toUpperCase()}`}
                    aria-label={`Đổi màu chữ sang ${hex}`}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleSaveTextColor}
                className="h-5.5 px-2 rounded-full border border-dashed border-purple-300 bg-purple-50/80 hover:bg-purple-100 text-[10px] font-bold text-[#5b21b6] inline-flex items-center gap-0.5 cursor-pointer"
                title="Lưu màu chữ hiện tại vào danh sách nhanh"
              >
                <Plus className="w-2.5 h-2.5" />
                <span>Lưu màu</span>
              </button>
            </div>

            {/* EXPANDABLE FULL UNLIMITED COLOR PALETTE (Text + Interface + Fonts) */}
            {paletteExpanded && (
              <div className="pt-2 border-t border-purple-200/80 space-y-2.5">
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-purple-100/75 border border-purple-200">
                  <button
                    type="button"
                    onClick={() => setPaletteTab('text')}
                    className={`h-7 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      paletteTab === 'text'
                        ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-xs'
                        : 'text-[#4c1d95] hover:bg-white/70'
                    }`}
                  >
                    <Type className="w-3 h-3 shrink-0" />
                    <span>Màu Chữ &amp; Font</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaletteTab('interface')}
                    className={`h-7 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-all ${
                      paletteTab === 'interface'
                        ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-xs'
                        : 'text-[#4c1d95] hover:bg-white/70'
                    }`}
                  >
                    <Palette className="w-3 h-3 shrink-0" />
                    <span>Màu Giao Diện &amp; Nền</span>
                  </button>
                </div>

                {paletteTab === 'text' ? (
                  <div className="space-y-2">
                    {/* Live Preview */}
                    <div className="rounded-xl px-2.5 py-2 border border-purple-200 bg-purple-50/60 space-y-0.5">
                      <div
                        className="text-xs font-bold truncate"
                        style={{ color: currentTextHex, fontFamily: activeFont.cssFamily }}
                      >
                        {activeFont.sampleText}
                      </div>
                      <div
                        className="text-[10px] truncate opacity-85"
                        style={{ color: currentTextHex, fontFamily: activeFont.cssFamily }}
                      >
                        {activeFont.name} — {activeFont.description}
                      </div>
                    </div>

                    {/* Text Hue / Saturation / Lightness Sliders */}
                    <div className="space-y-1.5">
                      <div>
                        <div className="flex justify-between text-[10px] font-semibold text-[#5b21b6] mb-0.5">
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
                          aria-label="Thanh sắc độ màu chữ"
                          className="w-full h-2 rounded-full appearance-none cursor-pointer"
                          style={{
                            background:
                              'linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <div className="flex justify-between text-[10px] font-semibold text-[#5b21b6] mb-0.5">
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
                            aria-label="Độ tươi màu chữ"
                            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                            style={{
                              background: `linear-gradient(to right, ${hslToHex(textHsl.h, 0, 42)}, ${hslToHex(textHsl.h, 100, 42)})`,
                            }}
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-[10px] font-semibold text-[#5b21b6] mb-0.5">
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

                    {/* Saved Colors With Remove */}
                    {customText.savedTextColors.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {customText.savedTextColors.map((hex) => (
                          <div key={`edit-${hex}`} className="relative group">
                            <button
                              type="button"
                              onClick={() => applyCustomTextColor(hex)}
                              className="w-5.5 h-5.5 rounded-full border border-purple-300 cursor-pointer"
                              style={{ backgroundColor: hex }}
                              title={hex.toUpperCase()}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveSavedTextColor(hex)}
                              className="w-3.5 h-3.5 rounded-full bg-zinc-900/85 text-white text-[9px] inline-flex items-center justify-center absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                              aria-label={`Xóa màu ${hex}`}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Web Fonts List */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#3b1d68]">
                          Kho Font Chữ ({WEB_FONTS.length} font)
                        </span>
                        {activeFont.id !== DEFAULT_WEB_FONT_ID && (
                          <button
                            type="button"
                            onClick={() => handleSelectFont(DEFAULT_WEB_FONT_ID)}
                            className="text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                          >
                            Về Quicksand
                          </button>
                        )}
                      </div>
                      <div className="max-h-32 overflow-y-auto rounded-xl border border-purple-200 bg-white divide-y divide-purple-100">
                        {WEB_FONTS.map((font) => {
                          const selected = activeFont.id === font.id;
                          return (
                            <button
                              key={font.id}
                              type="button"
                              onClick={() => handleSelectFont(font.id)}
                              className={`w-full px-2.5 py-1.5 text-left flex items-center justify-between gap-2 cursor-pointer text-[11px] ${
                                selected
                                  ? 'bg-purple-100/80 text-[#4c1d95] font-bold'
                                  : 'text-[#2e1e4b] hover:bg-purple-50'
                              }`}
                            >
                              <span
                                className="truncate"
                                style={{ fontFamily: font.cssFamily }}
                              >
                                🔤 {font.name} ({font.description})
                              </span>
                              {selected && <Check className="w-3 h-3 text-[#6d28d9] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <label className="relative w-7 h-7 rounded-lg border border-purple-200 overflow-hidden shrink-0 cursor-pointer">
                        <input
                          type="color"
                          value={currentPrimaryHex}
                          onChange={(e) => applyCustomPrimaryHex(e.target.value)}
                          className="absolute inset-0 w-10 h-10 -top-1.5 -left-1.5 cursor-pointer"
                          aria-label="Chọn màu chủ đạo giao diện"
                        />
                      </label>
                      <input
                        type="text"
                        value={primaryHexInput}
                        onChange={(e) => {
                          setPrimaryHexInput(e.target.value);
                          const normalized = normalizeHex(e.target.value);
                          if (normalized) applyCustomPrimaryHex(normalized);
                        }}
                        maxLength={7}
                        className="flex-1 min-w-0 h-7 px-2 rounded-lg border border-purple-200 bg-white font-mono-num text-[11px] font-bold uppercase text-[#2e1e4b]"
                      />
                      <button
                        type="button"
                        onClick={() => applyCustomPrimaryHex(randomHexColor())}
                        className="h-7 px-2 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5b21b6] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Dices className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={handleSavePrimaryColor}
                        className="h-7 px-2.5 rounded-lg bg-gradient-to-r from-violet-500 to-pink-500 text-white text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Lưu</span>
                      </button>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={primaryHsl.h}
                      onChange={(e) =>
                        applyCustomPrimaryHex(
                          hslToHex(
                            Number(e.target.value),
                            Math.max(35, primaryHsl.s),
                            Math.min(62, Math.max(35, primaryHsl.l))
                          )
                        )
                      }
                      aria-label="Thanh sắc độ màu chủ đạo"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(to right, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff2d55, #ff3b30)',
                      }}
                    />

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-purple-100">
                      <span className="text-[11px] font-bold text-[#3b1d68]">
                        Màu nền web riêng
                      </span>
                      <div className="flex items-center gap-1.5">
                        <label className="relative w-6 h-6 rounded-md border border-purple-200 overflow-hidden cursor-pointer">
                          <input
                            type="color"
                            value={
                              customTheme.customBgHex ||
                              (settings.theme === 'dark' ? '#141c30' : '#fff8fa')
                            }
                            onChange={(e) => applyCustomBgHex(e.target.value)}
                            className="absolute inset-0 w-9 h-9 -top-1.5 -left-1.5 cursor-pointer"
                            aria-label="Chọn màu nền web"
                          />
                        </label>
                        {customTheme.customBgHex && (
                          <button
                            type="button"
                            onClick={() => applyCustomBgHex('')}
                            className="h-6 px-2 rounded-md border border-purple-200 bg-white text-[10px] font-bold text-[#4c1d95] cursor-pointer"
                          >
                            Tự động
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* BODY: 3-Column Squirrel Grid OR Admin-Only Locked Editor */}
        {!(isAdmin && adminView === 'editor') ? (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {resolvedThemes.map((theme) => {
              const isActive = theme.id === activeSquirrelId;
              return (
                <div key={theme.id} className="relative group">
                  <button
                    type="button"
                    onClick={() => handleSelectSquirrelTheme(theme)}
                    style={{
                      background: `linear-gradient(145deg, ${theme.accentGlow}24 0%, rgba(16, 14, 34, 0.24) 55%, ${theme.primaryHex}29 100%)`,
                      backdropFilter: 'blur(2.5px)',
                      WebkitBackdropFilter: 'blur(2.5px)',
                      borderColor: isActive ? '#f3dc92' : 'rgba(255, 255, 255, 0.65)',
                      boxShadow: isActive
                        ? '0 0 18px rgba(243, 220, 146, 0.48), 0 4px 12px rgba(20, 14, 42, 0.22), inset 0 0 14px rgba(243, 220, 146, 0.22)'
                        : '0 4px 12px rgba(20, 14, 42, 0.14)',
                    }}
                    className="w-full min-h-[100px] sm:min-h-[110px] rounded-2xl border-[1.5px] px-2 pt-2 pb-2 flex flex-col items-center justify-between relative overflow-hidden cursor-pointer transition-all active:scale-[0.97] hover:scale-[1.02]"
                  >
                    <CardBackdropPattern pattern={theme.cardPattern} glow={theme.accentGlow} />

                    {/* Top Row: Glossy Gradient Dot + Active Gold Check Badge */}
                    <div className="relative z-10 w-full flex items-center justify-between">
                      <span
                        className="w-3 h-3 rounded-full shadow-xs border border-white/50 relative overflow-hidden"
                        style={{
                          background: `linear-gradient(135deg, ${theme.dotColors[0]} 0%, ${theme.dotColors[1]} 100%)`,
                        }}
                        aria-hidden="true"
                      >
                        <span className="absolute top-0.5 left-0.5 w-1 h-1 rounded-full bg-white/80" />
                      </span>

                      {isActive ? (
                        <span
                          className="w-4.5 h-4.5 rounded-full bg-[#f3dc92] text-[#15130f] inline-flex items-center justify-center shadow-sm"
                          aria-label="Đang chọn"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="w-4.5 h-4.5" aria-hidden="true" />
                      )}
                    </div>

                    {/* Center: Custom Cute Squirrel Icon */}
                    <div className="relative z-10 my-0.5 flex items-center justify-center">
                      <SquirrelThemeIcon
                        theme={theme}
                        className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
                      />
                    </div>

                    {/* Bottom Title with subtle glass pill so text stays readable over artwork */}
                    <span
                      className="relative z-10 px-1.5 py-0.5 rounded-full bg-black/35 text-[11px] font-bold truncate max-w-full leading-tight drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"
                      style={{ color: isActive ? '#fde68a' : '#ffffff' }}
                    >
                      {theme.name}
                    </span>
                  </button>

                  {/* Admin-Only quick edit button on card */}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAdminEditorFor(theme);
                      }}
                      className="absolute top-1.5 right-1.5 z-20 w-5.5 h-5.5 rounded-full bg-white/90 hover:bg-purple-600 text-[#4c1d95] hover:text-white border border-purple-300 shadow-sm inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                      aria-label={`Chỉnh sửa theme ${theme.name}`}
                      title={`Chỉnh sửa ${theme.name}`}
                    >
                      <Pencil className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {isAdmin ? (
              <button
                type="button"
                onClick={startCreateCustomSquirrelTheme}
                className="w-full min-h-[100px] sm:min-h-[110px] rounded-2xl border border-dashed border-white/80 bg-white/30 hover:bg-white/45 px-2 py-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors backdrop-blur-[2px] shadow-xs"
              >
                <Plus className="w-5 h-5 text-[#4c1d95]" />
                <span className="text-[11px] font-bold text-[#3b1d68]">Thêm Theme</span>
              </button>
            ) : (
              <div
                className="w-full min-h-[100px] sm:min-h-[110px] rounded-2xl border border-dashed border-white/75 bg-white/25 px-2 py-3 flex flex-col items-center justify-center gap-1.5 select-none backdrop-blur-[2px]"
                aria-hidden="true"
              >
                <Sparkles className="w-4 h-4 text-[#5b21b6]" />
                <span className="text-[11px] font-bold text-[#3b1d68]">Sắp thêm</span>
              </div>
            )}
          </div>
        ) : (
          /* STRICTLY ADMIN-ONLY LOCKED THEME EDITOR (Bright Frosted Card) */
          <form
            onSubmit={handleSaveSquirrelThemeEdit}
            className="space-y-3 rounded-xl bg-white/88 backdrop-blur-md p-3.5 border border-purple-200/85 text-[#2e1e4b] shadow-sm"
          >
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-100/90 border border-purple-200 text-[11px] font-bold text-[#4c1d95]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Đã khóa vĩnh viễn: Chỉ Chủ Tiệm mới nhìn thấy để chỉnh sửa</span>
            </div>

            {!creatingCustomTheme && (
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#3b1d68]">
                  Chọn thẻ Theme cần chỉnh sửa
                </label>
                <select
                  value={editingThemeId}
                  onChange={(e) => {
                    const found = resolvedThemes.find((t) => t.id === e.target.value);
                    if (found) loadThemeIntoEditor(found);
                  }}
                  className="w-full h-9 px-3 rounded-xl border border-purple-200 bg-white text-xs font-semibold text-[#2e1e4b] outline-none focus:border-purple-400"
                >
                  {resolvedThemes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} {t.isCustom ? '(Tự tạo)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#3b1d68]">
                Tên chủ đề Theme
              </label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={28}
                placeholder="VD: Vàng Gold..."
                className="w-full h-9 px-3 rounded-xl border border-purple-200 bg-white text-xs font-semibold text-[#2e1e4b] outline-none focus:border-purple-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#3b1d68]">Màu chủ đạo</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={normalizeHex(draftPrimary) || '#d93b68'}
                    onChange={(e) => setDraftPrimary(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-purple-200 bg-white cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={draftPrimary}
                    onChange={(e) => setDraftPrimary(e.target.value)}
                    maxLength={7}
                    className="flex-1 min-w-0 h-9 px-2 rounded-lg border border-purple-200 bg-white font-mono text-[11px] uppercase text-[#2e1e4b]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#3b1d68]">Màu nền trang</label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={normalizeHex(draftBg) || '#fff8fa'}
                    onChange={(e) => setDraftBg(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-purple-200 bg-white cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={draftBg}
                    onChange={(e) => setDraftBg(e.target.value)}
                    maxLength={7}
                    className="flex-1 min-w-0 h-9 px-2 rounded-lg border border-purple-200 bg-white font-mono text-[11px] uppercase text-[#2e1e4b]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#3b1d68]">Chấm màu góc</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={normalizeHex(draftDot1) || '#f8e38c'}
                    onChange={(e) => setDraftDot1(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-purple-200 bg-white cursor-pointer"
                    aria-label="Màu chấm trên"
                  />
                  <input
                    type="color"
                    value={normalizeHex(draftDot2) || '#b7892f'}
                    onChange={(e) => setDraftDot2(e.target.value)}
                    className="w-9 h-9 rounded-lg border border-purple-200 bg-white cursor-pointer"
                    aria-label="Màu chấm dưới"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#3b1d68]">Chế độ Sáng / Tối</label>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-purple-100/70 border border-purple-200">
                  <button
                    type="button"
                    onClick={() => setDraftMode('light')}
                    className={`h-7 rounded-lg text-[11px] font-bold cursor-pointer ${
                      draftMode === 'light'
                        ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-xs'
                        : 'text-[#4c1d95]'
                    }`}
                  >
                    ☀️ Sáng
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftMode('dark')}
                    className={`h-7 rounded-lg text-[11px] font-bold cursor-pointer ${
                      draftMode === 'dark'
                        ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white shadow-xs'
                        : 'text-[#4c1d95]'
                    }`}
                  >
                    🌙 Tối
                  </button>
                </div>
              </div>
            </div>

            {(creatingCustomTheme || !SQUIRREL_THEMES.some((t) => t.id === editingThemeId)) && (
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#3b1d68]">Phụ kiện Con Sóc</label>
                <select
                  value={draftAccessory}
                  onChange={(e) => setDraftAccessory(e.target.value as SquirrelAccessoryType)}
                  className="w-full h-9 px-3 rounded-xl border border-purple-200 bg-white text-xs font-semibold text-[#2e1e4b]"
                >
                  {ACCESSORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>{creatingCustomTheme ? 'Tạo Theme Sóc' : 'Lưu & Áp Dụng'}</span>
              </button>

              {!creatingCustomTheme && SQUIRREL_THEMES.some((t) => t.id === editingThemeId) && (
                <button
                  type="button"
                  onClick={() => handleResetSquirrelOverride(editingThemeId)}
                  className="min-h-[40px] px-3 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-xs font-bold text-[#4c1d95] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Mặc định</span>
                </button>
              )}

              {!creatingCustomTheme && !SQUIRREL_THEMES.some((t) => t.id === editingThemeId) && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustomSquirrelTheme(editingThemeId)}
                  className="min-h-[40px] px-3 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Xóa</span>
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
