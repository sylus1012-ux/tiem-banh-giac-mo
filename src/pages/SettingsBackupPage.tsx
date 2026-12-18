import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  CloudUpload,
  Crown,
  Download,
  ImagePlus,
  Moon,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { ACCENT_PRESETS } from '../data/presets';
import { ENTERTAINMENT_LOCATIONS } from '../data/entertainmentData';
import { dbService } from '../services/db';
import {
  formatBytes,
  formatDateTimeVi,
} from '../utils/helpers';
import { ConfirmModal } from '../components/ConfirmModal';
import { EquippedAvatarWithFrame } from '../components/EquippedAvatarWithFrame';
import { runWithMagicOven } from '../components/MagicOvenLoader';
import { isImageAvatarSrc, processAvatarFileToDataUrl } from '../utils/avatarUpload';
import {
  checkForAppUpdateNow,
  subscribePwaUpdateStatus,
  triggerOpenUpdateNotice,
  type PwaUpdateStatus,
} from '../utils/pwaUpdate';
import { CURRENT_RELEASE_VERSION } from '../data/releaseHistory';
import {
  type AutoColorEntryMode,
  clampAutoColorSpeedSec,
  DEFAULT_AUTO_COLOR_SPEED_SEC,
  getLocalAutoColorPref,
  getLocalAutoColorSpeedPref,
  MAX_AUTO_COLOR_SPEED_SEC,
  MIN_AUTO_COLOR_SPEED_SEC,
  setLocalAutoColorPref,
  setLocalAutoColorSpeedPref,
} from '../data/welcomeEntryAnimationsData';
import type { AccentPresetKey, ExportPayload, SealAppearanceConfig } from '../types';

export const SettingsBackupPage: React.FC = () => {
  const {
    settings,
    entertainment,
    updateSettings,
    characters,
    backups,
    isAdmin,
    createBackupSnapshot,
    getExportPayload,
    restoreFromPayload,
    clearAllData,
    lastOwnerSyncAt,
    isSyncingOwner,
    syncOwnerNow,
    isCloudOwner,
    cloudSyncEmail,
    cloudSyncBusy,
    lastCloudSyncError,
    connectCloudSync,
    exportBackupJson,
    importBackupJson,
    pushToast,
  } = useBakery();

  const [tab, setTab] = useState<'appearance' | 'random-bg' | 'backup' | 'profile'>('appearance');
  const [importFilePayload, setImportFilePayload] = useState<Partial<ExportPayload> | null>(null);
  const [importSummary, setImportSummary] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [pwaStatus, setPwaStatus] = useState<PwaUpdateStatus | null>(null);
  const [checkingPwa, setCheckingPwa] = useState(false);

  useEffect(() => {
    return subscribePwaUpdateStatus((next) => setPwaStatus(next));
  }, []);

  const handleCheckPwaUpdate = async () => {
    setCheckingPwa(true);
    try {
      const res = await checkForAppUpdateNow();
      pushToast(res.message, res.updated ? 'sparkle' : 'info');
    } finally {
      setCheckingPwa(false);
    }
  };

  useEffect(() => {
    if (!isAdmin && (tab === 'random-bg' || tab === 'backup')) {
      setTab('appearance');
    }
  }, [isAdmin, tab]);

  // Admin Random Background Studio inputs
  const [customColorA, setCustomColorA] = useState('#ffe4f0');
  const [customColorB, setCustomColorB] = useState('#ede2ff');
  const [overrideTarget, setOverrideTarget] = useState('route:home');
  const [overrideColor, setOverrideColor] = useState('#fff4f8');

  const fileRef = useRef<HTMLInputElement | null>(null);
  const avatarFileRef = useRef<HTMLInputElement | null>(null);

  const handleUploadProfileAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await runWithMagicOven(
        'Đang ủ phép xử lý ảnh đại diện của bạn...',
        () => processAvatarFileToDataUrl(file),
        { minDurationMs: 650 }
      );
      updateSettings((p) => ({
        ...p,
        profile: { ...p.profile, avatar: dataUrl },
      }));
      pushToast('Đã tải lên và lưu Avatar từ máy vĩnh viễn!', 'success');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Không thể đọc ảnh Avatar này.',
        'error'
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const hasCustomAvatarImage = isImageAvatarSrc(settings.profile?.avatar);

  const sealApp = settings.sealAppearance || {};
  const entryColorSpeeds: Record<'envelope' | 'hourglass' | 'windchime', number> = {
    envelope:
      typeof sealApp.entryAutoColorSpeedEnvelope === 'number'
        ? clampAutoColorSpeedSec(sealApp.entryAutoColorSpeedEnvelope)
        : getLocalAutoColorSpeedPref('envelope'),
    hourglass:
      typeof sealApp.entryAutoColorSpeedHourglass === 'number'
        ? clampAutoColorSpeedSec(sealApp.entryAutoColorSpeedHourglass)
        : getLocalAutoColorSpeedPref('hourglass'),
    windchime:
      typeof sealApp.entryAutoColorSpeedWindchime === 'number'
        ? clampAutoColorSpeedSec(sealApp.entryAutoColorSpeedWindchime)
        : getLocalAutoColorSpeedPref('windchime'),
  };

  const entryAutoColorEnabledMap: Record<'envelope' | 'hourglass' | 'windchime', boolean> = {
    envelope:
      typeof sealApp.entryAutoColorEnvelope === 'boolean'
        ? sealApp.entryAutoColorEnvelope
        : getLocalAutoColorPref('envelope'),
    hourglass:
      typeof sealApp.entryAutoColorHourglass === 'boolean'
        ? sealApp.entryAutoColorHourglass
        : getLocalAutoColorPref('hourglass'),
    windchime:
      typeof sealApp.entryAutoColorWindchime === 'boolean'
        ? sealApp.entryAutoColorWindchime
        : getLocalAutoColorPref('windchime'),
  };

  const speedFieldForMode = (
    mode: 'envelope' | 'hourglass' | 'windchime'
  ): keyof Pick<
    SealAppearanceConfig,
    'entryAutoColorSpeedEnvelope' | 'entryAutoColorSpeedHourglass' | 'entryAutoColorSpeedWindchime'
  > =>
    mode === 'envelope'
      ? 'entryAutoColorSpeedEnvelope'
      : mode === 'hourglass'
        ? 'entryAutoColorSpeedHourglass'
        : 'entryAutoColorSpeedWindchime';

  const autoColorFieldForMode = (
    mode: 'envelope' | 'hourglass' | 'windchime'
  ): keyof Pick<
    SealAppearanceConfig,
    'entryAutoColorEnvelope' | 'entryAutoColorHourglass' | 'entryAutoColorWindchime'
  > =>
    mode === 'envelope'
      ? 'entryAutoColorEnvelope'
      : mode === 'hourglass'
        ? 'entryAutoColorHourglass'
        : 'entryAutoColorWindchime';

  const handleChangeEntryAutoColorSpeed = (
    mode: 'envelope' | 'hourglass' | 'windchime',
    rawSec: number
  ) => {
    const clamped = clampAutoColorSpeedSec(rawSec);
    setLocalAutoColorSpeedPref(mode, clamped);
    const field = speedFieldForMode(mode);
    updateSettings((p) => ({
      ...p,
      sealAppearance: {
        ...(p.sealAppearance || {}),
        [field]: clamped,
      },
    }));
  };

  const handleToggleEntryAutoColor = (mode: 'envelope' | 'hourglass' | 'windchime') => {
    const nextVal = !entryAutoColorEnabledMap[mode];
    setLocalAutoColorPref(mode, nextVal);
    const field = autoColorFieldForMode(mode);
    updateSettings((p) => ({
      ...p,
      sealAppearance: {
        ...(p.sealAppearance || {}),
        [field]: nextVal,
      },
    }));
    const labelMap: Record<AutoColorEntryMode, string> = {
      envelope: 'Phong Thư Phép Thuật',
      hourglass: 'Đồng Hồ Cát Ngân Hà',
      windchime: 'Chuông Gió Đổi Màu',
      musicbox: 'Hộp Nhạc Đu Quay',
    };
    pushToast(
      `${nextVal ? 'Đã BẬT' : 'Đã TẮT'} tự động đổi màu cho ${labelMap[mode]} (đồng bộ Web & App)!`,
      'sparkle'
    );
  };

  const handleResetEntryAutoColorSpeeds = () => {
    (['envelope', 'hourglass', 'windchime'] as const).forEach((m) => {
      setLocalAutoColorSpeedPref(m, DEFAULT_AUTO_COLOR_SPEED_SEC);
    });
    updateSettings((p) => ({
      ...p,
      sealAppearance: {
        ...(p.sealAppearance || {}),
        entryAutoColorSpeedEnvelope: DEFAULT_AUTO_COLOR_SPEED_SEC,
        entryAutoColorSpeedHourglass: DEFAULT_AUTO_COLOR_SPEED_SEC,
        entryAutoColorSpeedWindchime: DEFAULT_AUTO_COLOR_SPEED_SEC,
      },
    }));
    pushToast(
      `Đã đặt lại tốc độ đổi màu mặc định (${DEFAULT_AUTO_COLOR_SPEED_SEC.toFixed(1)} giây) cho cả 3 hiệu ứng! ✨`,
      'sparkle'
    );
  };

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : '';
  const isSharedPreHost = currentHostname.includes('ais-pre-');
  const isDevHost = currentHostname.includes('ais-dev-');

  const storageBytes = dbService.estimateBytes(getExportPayload());

  const handleExportFull = () => {
    exportBackupJson('full');
  };

  const handleExportCharsMusic = () => {
    exportBackupJson('chars-music');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await runWithMagicOven(
        'Đang đọc & kiểm tra gói dữ liệu...',
        async () => {
          const text = await file.text();
          return JSON.parse(text) as Partial<ExportPayload> & {
            character?: ExportPayload['characters'][number];
            tracks?: ExportPayload['musicTracks'];
          };
        },
        { minDurationMs: 650 }
      );
      if (parsed.character && parsed.character.name) {
        setImportFilePayload({ characters: [parsed.character] });
        setImportSummary(`Đã tìm thấy 1 nhân vật ("${parsed.character.name}").`);
      } else if (Array.isArray(parsed.characters)) {
        setImportFilePayload(parsed);
        const trackCount = Array.isArray(parsed.entertainment?.musicTracks)
          ? parsed.entertainment.musicTracks.length
          : Array.isArray(parsed.musicTracks)
            ? parsed.musicTracks.length
            : Array.isArray(parsed.tracks)
              ? parsed.tracks.length
              : 0;
        const frameCount = Array.isArray(parsed.entertainment?.ownedAvatarFrames)
          ? parsed.entertainment.ownedAvatarFrames.length
          : 0;
        const moduleCount =
          parsed.localModules && typeof parsed.localModules === 'object'
            ? Object.keys(parsed.localModules).length
            : 0;
        setImportSummary(
          `Đã tìm thấy ${parsed.characters.length} nhân vật` +
            (trackCount > 0 ? `, ${trackCount} bài nhạc` : '') +
            (frameCount > 0 ? `, ${frameCount} khung ảnh` : '') +
            (moduleCount > 0 ? ` và ${moduleCount} dữ liệu góc giải trí ngọt ngào` : '') +
            ' trong tệp sao lưu.'
        );
      } else if (
        Array.isArray(parsed.musicTracks) ||
        Array.isArray(parsed.tracks) ||
        Array.isArray(parsed.entertainment?.musicTracks)
      ) {
        importBackupJson(parsed, { conflictMode: 'overwrite' });
        setImportFilePayload(null);
      } else {
        pushToast('Tệp JSON không đúng định dạng Tiệm Bánh Giấc Mơ.', 'error');
      }
    } catch {
      pushToast('Không thể đọc tệp JSON. Vui lòng kiểm tra lại tệp nhé!', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addCustomPaletteEntry = (asGradient: boolean) => {
    const entry = asGradient
      ? `linear-gradient(135deg, ${customColorA} 0%, ${customColorB} 100%)`
      : customColorA;
    updateSettings(
      (prev) => ({
        ...prev,
        randomBg: {
          ...prev.randomBg,
          customPalette: [entry, ...prev.randomBg.customPalette],
        },
      }),
      true
    );
    pushToast('Đã thêm màu mới vào bảng màu Random vô hạn! 🌈', 'sparkle');
  };

  const applyFeatureOverride = () => {
    updateSettings(
      (prev) => ({
        ...prev,
        randomBg: {
          ...prev.randomBg,
          featureOverrides: {
            ...prev.randomBg.featureOverrides,
            [overrideTarget]: overrideColor,
          },
        },
      }),
      true
    );
    pushToast('Đã thiết lập màu nền riêng cho tính năng! 🎨', 'sparkle');
  };

  const removeFeatureOverride = (key: string) => {
    updateSettings(
      (prev) => {
        const next = { ...prev.randomBg.featureOverrides };
        delete next[key];
        return {
          ...prev,
          randomBg: { ...prev.randomBg, featureOverrides: next },
        };
      },
      true
    );
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl flex items-center gap-2">
            <Settings className="w-6 h-6 text-[var(--tbgm-primary)]" />
            Góc Bếp Cài Đặt & Kho Bảo Quản
          </h1>
          <p className="text-sm text-[var(--tbgm-muted)] mt-0.5">
            Tùy biến giao diện sáng/tối, màu nền ngẫu nhiên vô hạn và sao lưu dữ liệu cục bộ IndexedDB.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bakery-card rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto">
        {[
          { id: 'appearance', label: 'Giao diện & Màu chủ đạo', icon: <Palette className="w-4 h-4" />, adminOnly: false },
          { id: 'random-bg', label: 'Studio Random Màu Nền (Chủ Tiệm)', icon: <Sparkles className="w-4 h-4" />, adminOnly: true },
          { id: 'backup', label: 'Kho Bảo Quản & Import/Export', icon: <Archive className="w-4 h-4" />, adminOnly: true },
          { id: 'profile', label: 'Hồ sơ tài khoản', icon: <User className="w-4 h-4" />, adminOnly: false },
        ]
          .filter((t) => !t.adminOnly || isAdmin)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'bg-[var(--tbgm-primary)] text-white' : 'text-[var(--tbgm-muted)]'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
      </div>

      {/* TAB 1: APPEARANCE */}
      {tab === 'appearance' && (
        <div className="bakery-card rounded-3xl p-6 space-y-6">
          {/* Light / Dark Mode */}
          <div>
            <h2 className="font-display font-bold text-lg mb-2">Chế độ Sáng / Đêm Ngọt (Dark Mode)</h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => updateSettings((p) => ({ ...p, theme: 'light' }))}
                className={`px-5 py-3 rounded-2xl border-2 text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${
                  settings.theme === 'light'
                    ? 'border-[var(--tbgm-primary)] bg-rose-50 text-rose-900'
                    : 'border-[var(--tbgm-border)]'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Kem Sáng Ngọt Ngào</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings((p) => ({ ...p, theme: 'dark' }))}
                className={`px-5 py-3 rounded-2xl border-2 text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'border-[var(--tbgm-primary)] bg-rose-950 text-rose-100'
                    : 'border-[var(--tbgm-border)]'
                }`}
              >
                <Moon className="w-4 h-4 text-pink-300" />
                <span>Đêm Cherry Tím Ngọt</span>
              </button>
            </div>
          </div>

          {/* 8 Accent Color Presets */}
          <div>
            <h2 className="font-display font-bold text-lg mb-2">8 Bảng Màu Chủ Đạo Pastel</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(Object.keys(ACCENT_PRESETS) as AccentPresetKey[]).map((key) => {
                const preset = ACCENT_PRESETS[key];
                const active = !settings.customTheme?.enabled && settings.accent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      updateSettings((p) => ({
                        ...p,
                        accent: key,
                        customTheme: { ...p.customTheme, enabled: false, customBgHex: '' },
                      }))
                    }
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      active ? 'border-[var(--tbgm-primary)] shadow-sm' : 'border-[var(--tbgm-border)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xl">{preset.emoji}</span>
                      <div className="flex items-center gap-1">
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.secondary }} />
                      </div>
                    </div>
                    <div className="font-bold text-sm mt-2">{preset.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font size & Animations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--tbgm-border)]">
            <div>
              <label className="block text-xs font-bold mb-1.5">Kích thước chữ</label>
              <div className="flex gap-2">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateSettings((p) => ({ ...p, fontSize: sz }))}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      settings.fontSize === sz
                        ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                        : 'border-[var(--tbgm-border)]'
                    }`}
                  >
                    {sz === 'sm' ? 'Nhỏ gọn' : sz === 'md' ? 'Tiêu chuẩn' : 'To dễ đọc'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">Hiệu ứng chuyển động &amp; Sparkle</label>
              <button
                type="button"
                onClick={() =>
                  updateSettings((p) => ({ ...p, animationsEnabled: !p.animationsEnabled }))
                }
                className={`px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  settings.animationsEnabled
                    ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                    : 'border-[var(--tbgm-border)]'
                }`}
              >
                {settings.animationsEnabled ? 'Đang bật hiệu ứng mềm mại ✨' : 'Đang tắt hiệu ứng'}
              </button>
            </div>
          </div>

          {/* Entry Animation Auto-Color Speed Sliders (Envelope, Hourglass, Wind Chime) */}
          <div className="p-4 sm:p-5 rounded-2xl border border-pink-200 dark:border-pink-800/60 bg-gradient-to-br from-pink-50/85 via-rose-50/75 to-purple-50/85 dark:from-rose-950/35 dark:via-purple-950/30 dark:to-pink-950/35 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--tbgm-primary)] shrink-0" />
                  <span>Tốc Độ Tự Đổi Màu Vô Hạn (Phong Thư · Đồng Hồ Cát · Chuông Gió)</span>
                </h3>
                <p className="text-xs text-[var(--tbgm-muted)] mt-0.5 leading-relaxed">
                  Kéo thanh trượt để chỉnh nhịp nhảy màu 360° nhanh hay chậm (từ 0.6s siêu nhanh tới 10.0s êm dịu). Mọi thay đổi tự động đồng bộ giữa Web, App cài ngoài màn hình và biểu tượng góc phải.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetEntryAutoColorSpeeds}
                className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 hover:bg-white inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-center"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mặc định ({DEFAULT_AUTO_COLOR_SPEED_SEC.toFixed(1)}s)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {(
                [
                  {
                    mode: 'envelope' as const,
                    emoji: '💌',
                    title: 'Phong Thư Phép Thuật',
                    accent: 'accent-pink-500',
                  },
                  {
                    mode: 'hourglass' as const,
                    emoji: '⏳',
                    title: 'Đồng Hồ Cát Ngân Hà',
                    accent: 'accent-indigo-500',
                  },
                  {
                    mode: 'windchime' as const,
                    emoji: '🎐',
                    title: 'Chuông Gió Đổi Màu',
                    accent: 'accent-violet-500',
                  },
                ] as const
              ).map((item) => {
                const speedSec = entryColorSpeeds[item.mode];
                const enabled = entryAutoColorEnabledMap[item.mode];
                const tempoHint =
                  speedSec <= 1.2
                    ? 'Siêu nhanh'
                    : speedSec <= 2.6
                      ? 'Nhịp vừa'
                      : speedSec <= 5.0
                        ? 'Êm dịu'
                        : 'Chậm chill';
                return (
                  <div
                    key={item.mode}
                    className="p-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/30 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm flex items-center gap-1.5">
                          <span aria-hidden="true">{item.emoji}</span>
                          <span className="truncate">{item.title}</span>
                        </div>
                        <div className="text-[11px] text-[var(--tbgm-muted)] mt-0.5">
                          {tempoHint} ·{' '}
                          <span className="font-mono-num font-bold text-[var(--tbgm-primary)]">
                            {speedSec.toFixed(1)} giây/lần
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleEntryAutoColor(item.mode)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border cursor-pointer shrink-0 whitespace-nowrap transition-colors ${
                          enabled
                            ? 'bg-[var(--tbgm-primary)] text-white border-transparent'
                            : 'bg-white/80 dark:bg-black/25 text-[var(--tbgm-muted)] border-[var(--tbgm-border)]'
                        }`}
                      >
                        {enabled ? 'Tự đổi: Bật' : 'Tự đổi: Tắt'}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <input
                        type="range"
                        min={MIN_AUTO_COLOR_SPEED_SEC}
                        max={MAX_AUTO_COLOR_SPEED_SEC}
                        step={0.2}
                        value={speedSec}
                        aria-label={`Tốc độ đổi màu ${item.title} (giây)`}
                        onChange={(e) =>
                          handleChangeEntryAutoColorSpeed(item.mode, Number(e.target.value))
                        }
                        className={`w-full cursor-pointer ${item.accent}`}
                      />
                      <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--tbgm-muted)]">
                        <span>Nhanh {MIN_AUTO_COLOR_SPEED_SEC.toFixed(1)}s</span>
                        <span>{DEFAULT_AUTO_COLOR_SPEED_SEC.toFixed(1)}s</span>
                        <span>Chậm {MAX_AUTO_COLOR_SPEED_SEC.toFixed(1)}s</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Christmas Sleigh Bell Interactive Button SFX Setting */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-emerald-300/90 bg-gradient-to-br from-emerald-50/90 via-rose-50/75 to-amber-50/85 tbgm-permanent-black text-black space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="font-display font-bold text-sm sm:text-base flex items-center gap-2 tbgm-permanent-black text-black">
                  <span>🔔 Chuông Giáng Sinh Nút Bấm (Interactive Jingle Bell)</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-200 border border-emerald-400">
                    {settings.christmasBellEnabled !== false ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                  </span>
                </div>
                <p className="text-xs font-semibold leading-relaxed tbgm-permanent-black text-black">
                  Tự động phát tiếng chuông Giáng Sinh lanh lảnh &amp; leng keng ngọt ngào mỗi khi anh chạm vào các nút bấm tương tác, thẻ tab và nút hành động trên toàn ứng dụng.
                </p>
              </div>

              <button
                type="button"
                data-no-christmas-bell="true"
                onClick={() => {
                  const nextVal = settings.christmasBellEnabled === false;
                  updateSettings((p) => ({ ...p, christmasBellEnabled: nextVal }));
                  if (nextVal) {
                    import('../utils/helpers').then(({ bakeryAudio }) => {
                      bakeryAudio.playChristmasButtonBell('festive', { force: true });
                    });
                  }
                  pushToast(
                    nextVal
                      ? '🔔 Đã BẬT âm thanh Chuông Giáng Sinh cho toàn bộ nút bấm!'
                      : '🔕 Đã TẮT âm thanh Chuông Giáng Sinh trên nút bấm.',
                    'sparkle'
                  );
                }}
                className={`h-10 px-4 rounded-full text-xs font-extrabold border-2 cursor-pointer shrink-0 tbgm-permanent-black text-black transition-all ${
                  settings.christmasBellEnabled !== false
                    ? 'bg-emerald-300 border-emerald-600 shadow-xs'
                    : 'bg-white border-emerald-300 hover:bg-emerald-100'
                }`}
              >
                {settings.christmasBellEnabled !== false
                  ? '🔔 Đang BẬT Chuông Giáng Sinh'
                  : '🔕 Bật Chuông Giáng Sinh'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-extrabold tbgm-permanent-black text-black">
                🎵 Nghe thử tiếng chuông nút bấm:
              </span>
              <button
                type="button"
                data-no-christmas-bell="true"
                onClick={() => {
                  import('../utils/helpers').then(({ bakeryAudio }) => {
                    bakeryAudio.playChristmasButtonBell('soft', { force: true });
                  });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white border border-emerald-300 hover:bg-emerald-100 cursor-pointer tbgm-permanent-black text-black"
              >
                ✨ Chuông Thanh Nhẹ
              </button>
              <button
                type="button"
                data-no-christmas-bell="true"
                onClick={() => {
                  import('../utils/helpers').then(({ bakeryAudio }) => {
                    bakeryAudio.playChristmasButtonBell('bright', { force: true });
                  });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white border border-emerald-300 hover:bg-emerald-100 cursor-pointer tbgm-permanent-black text-black"
              >
                🔔 Chuông Sleigh Bell Rộn Ràng
              </button>
              <button
                type="button"
                data-no-christmas-bell="true"
                onClick={() => {
                  import('../utils/helpers').then(({ bakeryAudio }) => {
                    bakeryAudio.playChristmasButtonBell('festive', { force: true });
                  });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white border border-rose-300 hover:bg-rose-100 cursor-pointer tbgm-permanent-black text-black"
              >
                🎄 Chuông Giáng Sinh Đôi (Nút Chính)
              </button>
            </div>
          </div>

          {/* Ambient Horror Audio Setting (for Góc Kinh Dị / Trinh Thám) */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-rose-300 bg-rose-50/90 tbgm-permanent-black text-black space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="font-display font-bold text-sm sm:text-base flex items-center gap-2 tbgm-permanent-black text-black">
                  <span>🕯️ Âm Thanh Rùng Rợn Nền (Ambient Horror Audio)</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-200 border border-rose-400">
                    {settings.ambientHorrorAudioEnabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}
                  </span>
                </div>
                <p className="text-xs font-semibold leading-relaxed tbgm-permanent-black text-black">
                  Phát âm thanh không gian rùng rợn tinh tế (tiếng gió đêm hú qua khe cửa cổ, tiếng ván sàn gỗ cót két trong hành lang tối, nhịp tim &amp; chuông đồng hồ âm giới) hoàn hảo khi trải nghiệm <strong>Góc Kinh Dị / Trinh Thám</strong>.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextVal = !settings.ambientHorrorAudioEnabled;
                  updateSettings((p) => ({ ...p, ambientHorrorAudioEnabled: nextVal }));
                  pushToast(
                    nextVal
                      ? '🕯️ Đã BẬT Âm Thanh Rùng Rợn Nền (Gió hú & Sàn gỗ cót két)!'
                      : '🕯️ Đã TẮT Âm Thanh Rùng Rợn Nền.',
                    'sparkle'
                  );
                }}
                className={`h-10 px-4 rounded-full text-xs font-extrabold border-2 cursor-pointer shrink-0 tbgm-permanent-black text-black transition-all ${
                  settings.ambientHorrorAudioEnabled
                    ? 'bg-rose-300 border-rose-600 shadow-xs'
                    : 'bg-white border-rose-300 hover:bg-rose-100'
                }`}
              >
                {settings.ambientHorrorAudioEnabled
                  ? '🕯️ Đang BẬT Âm Thanh Kinh Dị Nền'
                  : '🔇 Bật Âm Thanh Kinh Dị Nền'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-extrabold tbgm-permanent-black text-black">
                🎧 Nghe thử hiệu ứng ngay:
              </span>
              <button
                type="button"
                onClick={() => {
                  import('../utils/helpers').then(({ bakeryAudio }) => {
                    bakeryAudio.playHorrorSampleOnce('wind');
                  });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white border border-rose-300 hover:bg-rose-100 cursor-pointer tbgm-permanent-black text-black"
              >
                🌬️ Tiếng Gió Hú Đêm Khuya
              </button>
              <button
                type="button"
                onClick={() => {
                  import('../utils/helpers').then(({ bakeryAudio }) => {
                    bakeryAudio.playHorrorSampleOnce('creak');
                  });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white border border-rose-300 hover:bg-rose-100 cursor-pointer tbgm-permanent-black text-black"
              >
                🪵 Tiếng Sàn Gỗ Cót Két
              </button>
              <button
                type="button"
                onClick={() => {
                  import('../utils/helpers').then(({ bakeryAudio }) => {
                    bakeryAudio.playHorrorSampleOnce('heartbeat');
                  });
                }}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-white border border-rose-300 hover:bg-rose-100 cursor-pointer tbgm-permanent-black text-black"
              >
                🫀 Nhịp Tim &amp; Chuông Âm Giới
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADMIN RANDOM BACKGROUND COLOR STUDIO */}
      {tab === 'random-bg' && isAdmin && (
        <div className="bakery-card rounded-3xl p-6 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Crown className="w-5 h-5 text-[var(--tbgm-primary)]" />
                Studio Random Màu Nền Vô Hạn (Đặc quyền Chủ Tiệm)
              </h2>
              <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-1">
                Tự động đổi màu nền mượt mà liên tục không giới hạn bảng màu, bật gradient động, chỉnh tốc độ và đặt màu riêng cho từng tính năng hoặc từng địa điểm Góc Giải Trí!
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-2">
                <div className="text-xs font-bold">Chế độ Random liên tục</div>
                <button
                  type="button"
                  onClick={() =>
                    updateSettings(
                      (p) => ({
                        ...p,
                        randomBg: { ...p.randomBg, enabled: !p.randomBg.enabled },
                      }),
                      true
                    )
                  }
                  className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    settings.randomBg.enabled
                      ? 'bg-[var(--tbgm-primary)] text-white'
                      : 'border border-[var(--tbgm-border)]'
                  }`}
                >
                  {settings.randomBg.enabled ? 'Đang BẬT Random 🌈' : 'Đang TẮT'}
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-2">
                <div className="text-xs font-bold">
                  Tốc độ chuyển màu ({settings.randomBg.speedSeconds} giây)
                </div>
                <input
                  type="range"
                  min={3}
                  max={25}
                  value={settings.randomBg.speedSeconds}
                  onChange={(e) =>
                    updateSettings(
                      (p) => ({
                        ...p,
                        randomBg: { ...p.randomBg, speedSeconds: Number(e.target.value) },
                      }),
                      true
                    )
                  }
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-2">
                <div className="text-xs font-bold">Hiệu ứng ánh sáng & Gradient</div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings(
                        (p) => ({
                          ...p,
                          randomBg: { ...p.randomBg, gradientMode: !p.randomBg.gradientMode },
                        }),
                        true
                      )
                    }
                    className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      settings.randomBg.gradientMode
                        ? 'bg-[var(--tbgm-primary)] text-white'
                        : 'border border-[var(--tbgm-border)]'
                    }`}
                  >
                    Gradient
                  </button>
                  <select
                    value={settings.randomBg.lightEffect}
                    onChange={(e) =>
                      updateSettings(
                        (p) => ({
                          ...p,
                          randomBg: {
                            ...p.randomBg,
                            lightEffect: e.target.value as typeof p.randomBg.lightEffect,
                          },
                        }),
                        true
                      )
                    }
                    className="flex-1 px-2 rounded-xl text-xs font-bold border border-[var(--tbgm-border)] bg-white dark:bg-black/30"
                  >
                    <option value="soft">Nhẹ nhàng</option>
                    <option value="glow">Hào quang</option>
                    <option value="stars">Sao lấp lánh</option>
                    <option value="none">Tắt hiệu ứng</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Unlimited Custom Color / Gradient Builder */}
            <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-3">
              <div className="font-bold text-sm">Thêm màu đơn hoặc Gradient tự do vào vòng xoay Random</div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <span>Màu 1:</span>
                  <input
                    type="color"
                    value={customColorA}
                    onChange={(e) => setCustomColorA(e.target.value)}
                    className="w-10 h-9 rounded-xl cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <span>Màu 2:</span>
                  <input
                    type="color"
                    value={customColorB}
                    onChange={(e) => setCustomColorB(e.target.value)}
                    className="w-10 h-9 rounded-xl cursor-pointer"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => addCustomPaletteEntry(false)}
                  className="px-3.5 py-2 rounded-full text-xs font-bold border border-[var(--tbgm-border)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm màu đơn
                </button>
                <button
                  type="button"
                  onClick={() => addCustomPaletteEntry(true)}
                  className="px-3.5 py-2 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm Gradient
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {settings.randomBg.customPalette.map((bg, i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-xl border border-[var(--tbgm-border)] shadow-xs"
                    style={{ background: bg }}
                    title={bg}
                  />
                ))}
              </div>
            </div>

            {/* Per-Feature / Per-Location Color Overrides */}
            <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] space-y-3">
              <div className="font-bold text-sm">
                Thiết lập màu nền riêng cho từng tính năng / từng địa điểm Góc Giải Trí
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={overrideTarget}
                  onChange={(e) => setOverrideTarget(e.target.value)}
                  className="h-10 px-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-xs font-bold"
                >
                  <option value="route:home">Trang chủ</option>
                  <option value="route:vault">Kho Nhân Vật</option>
                  <option value="route:entertainment">Sảnh Góc Giải Trí</option>
                  {ENTERTAINMENT_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={`loc:${loc.id}`}>
                      {loc.emoji} {loc.name}
                    </option>
                  ))}
                </select>
                <input
                  type="color"
                  value={overrideColor}
                  onChange={(e) => setOverrideColor(e.target.value)}
                  className="w-12 h-10 rounded-xl cursor-pointer"
                />
                <button
                  type="button"
                  onClick={applyFeatureOverride}
                  className="h-10 px-4 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                >
                  Áp dụng màu riêng
                </button>
              </div>

              {Object.keys(settings.randomBg.featureOverrides).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {Object.entries(settings.randomBg.featureOverrides).map(([k, val]) => (
                    <div
                      key={k}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl border border-[var(--tbgm-border)] text-xs font-semibold"
                    >
                      <span className="w-4 h-4 rounded-full border" style={{ background: val }} />
                      <span>{k}</span>
                      <button
                        type="button"
                        onClick={() => removeFeatureOverride(k)}
                        className="text-rose-600 cursor-pointer"
                        aria-label={`Xóa màu riêng ${k}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KHO BẢO QUẢN (BACKUP / IMPORT / EXPORT) */}
      {tab === 'backup' && isAdmin && (
        <div className="space-y-5">
          {/* Web <-> App Live Sync & PWA Update Card (Owner Only) */}
          {isAdmin && (
            <div className="bakery-card rounded-3xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-[var(--tbgm-primary)]" />
                    <span>Đồng bộ Web ↔ App & Cập nhật Phiên Bản Mới (Chủ Tiệm)</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
                    Chỉ hiển thị riêng cho Chủ Tiệm: Tự động đồng bộ Cấp độ, 3 loại tiền tệ, Pokédex, Linh Thú, Túi Đồ, Điểm Danh và các góc chơi giữa trình duyệt web với App cài ngoài màn hình chính.
                  </p>
                </div>
                {lastOwnerSyncAt && (
                  <div className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap">
                    ✓ Đồng bộ lúc {formatDateTimeVi(lastOwnerSyncAt)}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!isCloudOwner && (
                  <button
                    type="button"
                    disabled={cloudSyncBusy}
                    onClick={() => void connectCloudSync()}
                    className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-purple-600 to-pink-600 text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm"
                  >
                    <CloudUpload className={`w-4 h-4 ${cloudSyncBusy ? 'animate-pulse' : ''}`} />
                    <span>
                      {cloudSyncBusy
                        ? 'Đang kết nối Cloud...'
                        : '☁️ Kết Nối Cloud Sync App ↔ Web (Google)'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={isSyncingOwner}
                  onClick={() => void syncOwnerNow()}
                  className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <CloudUpload className={`w-4 h-4 ${isSyncingOwner ? 'animate-pulse' : ''}`} />
                  <span>
                    {isSyncingOwner
                      ? 'Đang đồng bộ...'
                      : isCloudOwner
                        ? `☁️ Đồng bộ App ↔ Web (${cloudSyncEmail})`
                        : 'Đồng bộ dữ liệu ngay (Web ↔ Máy chủ)'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={checkingPwa}
                  onClick={() => void handleCheckPwaUpdate()}
                  className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${checkingPwa ? 'animate-spin' : ''}`} />
                  <span>{checkingPwa ? 'Đang kiểm tra...' : 'Kiểm tra & Cập nhật App mới nhất (PWA)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerOpenUpdateNotice({
                      mode: pwaStatus?.updateAvailable ? 'update-available' : 'history',
                      targetVersion: pwaStatus?.pendingTargetVersion || undefined,
                      releaseVersion: pwaStatus?.latestReleaseVersion || CURRENT_RELEASE_VERSION,
                      releases: pwaStatus?.latestReleases,
                      buildVersion: pwaStatus?.appVersion,
                    })
                  }
                  className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold border border-pink-300 bg-pink-100/85 hover:bg-pink-200/90 tbgm-permanent-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>📜 Chi tiết Cập nhật ({pwaStatus?.latestReleaseVersion || CURRENT_RELEASE_VERSION})</span>
                </button>
              </div>

              {lastCloudSyncError && (
                <div className="p-3 rounded-2xl bg-red-50/95 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-xs font-bold text-red-700 dark:text-red-200 leading-relaxed">
                  {lastCloudSyncError}
                </div>
              )}

              {pwaStatus?.appVersion && (
                <div className="text-[11px] text-[var(--tbgm-muted)] space-y-1">
                  <div>
                    Mã phiên bản máy chủ hiện tại:{' '}
                    <span className="font-mono font-bold">{pwaStatus.appVersion}</span>{' '}
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/80 dark:bg-black/30 border border-[var(--tbgm-border)] ml-1">
                      {isSharedPreHost
                        ? 'App Chia Sẻ (ais-pre)'
                        : isDevHost
                          ? 'Web Chỉnh Sửa (ais-dev)'
                          : currentHostname || 'Web'}
                    </span>
                  </div>
                  {isSharedPreHost && (
                    <div className="space-y-1">
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 font-semibold leading-relaxed">
                        Lưu ý: Bản App chia sẻ (ais-pre) chạy gói đóng gói riêng và tự cập nhật khi máy chủ đóng gói xong bản mới.
                      </p>
                      {pwaStatus.peerReleaseVersion &&
                        pwaStatus.peerReleaseVersion !== CURRENT_RELEASE_VERSION && (
                          <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                            Phát hiện Web (ais-dev) đang chạy bản{' '}
                            <span className="font-mono">{pwaStatus.peerReleaseVersion}</span> mới hơn bản hiện tại (
                            <span className="font-mono">{CURRENT_RELEASE_VERSION}</span>).{' '}
                            {pwaStatus.peerOriginUrl && (
                              <a
                                href={pwaStatus.peerOriginUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:opacity-80"
                              >
                                Mở trực tiếp Web {pwaStatus.peerReleaseVersion} ↗
                              </a>
                            )}
                          </p>
                        )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="bakery-card rounded-3xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-xl">Kho Bảo Quản Dữ Liệu (IndexedDB)</h2>
                <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] mt-0.5">
                  Toàn bộ dữ liệu được lưu an toàn cục bộ bằng IndexedDB (không dùng Firebase). File Export JSON đã bao gồm cả danh sách nhân vật, nhạc nền, tiến độ giải trí &amp; tài khoản thiết bị để mang sang link khác dễ dàng.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
                <div className="text-xs text-[var(--tbgm-muted)]">Lần sao lưu gần nhất</div>
                <div className="font-bold text-sm mt-1">
                  {formatDateTimeVi(backups[0]?.createdAt)}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
                <div className="text-xs text-[var(--tbgm-muted)]">Tổng số nhân vật</div>
                <div className="font-mono-num font-bold text-xl mt-0.5">{characters.length}</div>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-[var(--tbgm-border)]">
                <div className="text-xs text-[var(--tbgm-muted)]">Dung lượng ước tính</div>
                <div className="font-mono-num font-bold text-xl mt-0.5">
                  {formatBytes(storageBytes)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  void runWithMagicOven(
                    'Đang niêm phong bản sao lưu dữ liệu...',
                    () => createBackupSnapshot(),
                    { minDurationMs: 700 }
                  )
                }
                className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Archive className="w-4 h-4" />
                <span>Tạo bản sao lưu ngay</span>
              </button>
              <button
                type="button"
                onClick={handleExportCharsMusic}
                className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Xuất file JSON (Char &amp; Nhạc)</span>
              </button>
              <button
                type="button"
                onClick={handleExportFull}
                className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export toàn bộ JSON</span>
              </button>
              <label className="h-10 px-5 rounded-full text-xs sm:text-sm font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Nhập file JSON / Character Card</span>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="h-10 px-4 rounded-full text-xs font-bold border border-rose-300 text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Đặt lại dữ liệu</span>
                </button>
              )}
            </div>

            {/* Import Conflict Resolution Box */}
            {importFilePayload && (
              <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 space-y-3">
                <div className="font-bold text-sm">{importSummary}</div>
                <p className="text-xs text-[var(--tbgm-muted)]">
                  Chiếc hộp bánh này đã có dữ liệu. Nếu trùng ID nhân vật, bạn muốn xử lý thế nào?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void runWithMagicOven(
                        'Đang khôi phục & ghi đè dữ liệu nhân vật...',
                        () => {
                          restoreFromPayload(importFilePayload, 'overwrite');
                          setImportFilePayload(null);
                        },
                        { minDurationMs: 800 }
                      )
                    }
                    className="px-4 py-1.5 rounded-full text-xs font-bold bg-rose-600 text-white cursor-pointer"
                  >
                    Ghi đè nhân vật trùng
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runWithMagicOven(
                        'Đang nướng thêm bản sao dữ liệu nhân vật...',
                        () => {
                          restoreFromPayload(importFilePayload, 'duplicate');
                          setImportFilePayload(null);
                        },
                        { minDurationMs: 800 }
                      )
                    }
                    className="px-4 py-1.5 rounded-full text-xs font-bold bakery-btn-primary cursor-pointer"
                  >
                    Tạo bản sao mới
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void runWithMagicOven(
                        'Đang nhập dữ liệu nhân vật mới vào kho...',
                        () => {
                          restoreFromPayload(importFilePayload, 'skip');
                          setImportFilePayload(null);
                        },
                        { minDurationMs: 800 }
                      )
                    }
                    className="px-4 py-1.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] cursor-pointer"
                  >
                    Bỏ qua trùng lặp
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportFilePayload(null)}
                    className="px-3 py-1.5 text-xs font-semibold text-[var(--tbgm-muted)] cursor-pointer"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}

            {/* Saved Snapshots */}
            {backups.length > 0 && (
              <div className="pt-3 border-t border-[var(--tbgm-border)] space-y-2">
                <div className="text-xs font-bold text-[var(--tbgm-muted)]">
                  Bản sao lưu nhanh trong Kho Bảo Quản ({backups.length})
                </div>
                {backups.map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-2xl border border-[var(--tbgm-border)] flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold">{formatDateTimeVi(b.createdAt)}</div>
                      <div className="text-[var(--tbgm-muted)]">
                        {b.characterCount} nhân vật · {formatBytes(b.sizeBytes)}
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          void runWithMagicOven(
                            'Đang hâm nóng & khôi phục bản sao lưu...',
                            () => restoreFromPayload(b.data, 'overwrite'),
                            { minDurationMs: 800 }
                          )
                        }
                        className="px-3 py-1.5 rounded-full font-bold border border-[var(--tbgm-border)] hover:border-rose-400 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Khôi phục
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PROFILE */}
      {tab === 'profile' && (
        <div className="bakery-card rounded-3xl p-6 space-y-5 max-w-xl">
          <h2 className="font-display font-bold text-xl">
            {isAdmin ? 'Hồ Sơ Chủ Tiệm' : 'Hồ Sơ Khách Ghé Tiệm'}
          </h2>

          {/* Permanent Device Avatar Upload Card */}
          <div className="p-4 rounded-2xl border border-[var(--tbgm-border)] bg-rose-50/70 flex flex-col sm:flex-row items-center gap-4">
            <EquippedAvatarWithFrame
              frameId={entertainment.equippedAvatarFrameId}
              avatarSrc={hasCustomAvatarImage ? settings.profile.avatar : undefined}
              avatarEmoji={!hasCustomAvatarImage ? settings.profile?.avatar || '🧁' : '🧁'}
              sizeClass="w-24 h-24 sm:w-28 sm:h-28"
              alt={settings.profile.displayName || 'Avatar'}
            />
            <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
              <div className="text-sm font-bold tbgm-permanent-black">
                Ảnh Avatar Cá Nhân (Lưu Vĩnh Viễn)
              </div>
              <p className="text-xs tbgm-permanent-black opacity-80 leading-relaxed">
                Chọn bất kỳ ảnh nào từ điện thoại hoặc máy tính. Ảnh sẽ được lưu vĩnh viễn vào bộ nhớ trình duyệt và hiển thị cùng Khung Avatar đang trang bị.
              </p>
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/*"
                onChange={handleUploadProfileAvatar}
                className="hidden"
              />
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarFileRef.current?.click()}
                  className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{uploadingAvatar ? 'Đang xử lý ảnh...' : 'Tải ảnh Avatar từ máy'}</span>
                </button>
                {hasCustomAvatarImage && (
                  <button
                    type="button"
                    onClick={() => {
                      updateSettings((p) => ({
                        ...p,
                        profile: { ...p.profile, avatar: '🧁' },
                      }));
                      pushToast('Đã đặt lại Avatar về biểu tượng mặc định 🧁.', 'info');
                    }}
                    className="h-9 px-3.5 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white hover:border-rose-400 tbgm-permanent-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Đặt lại 🧁</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Tên hiển thị</label>
            <input
              type="text"
              value={settings.profile.displayName}
              onChange={(e) =>
                updateSettings((p) => ({
                  ...p,
                  profile: { ...p.profile, displayName: e.target.value },
                }))
              }
              className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Giới thiệu ngắn (Bio)</label>
            <textarea
              rows={3}
              value={settings.profile.bio}
              onChange={(e) =>
                updateSettings((p) => ({
                  ...p,
                  profile: { ...p.profile, bio: e.target.value },
                }))
              }
              className="w-full p-3 rounded-2xl border border-[var(--tbgm-border)] bg-white dark:bg-black/30 text-sm"
            />
          </div>

          <div className="pt-3 border-t border-[var(--tbgm-border)] flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSyncingOwner}
              onClick={() => void syncOwnerNow()}
              className="h-9 px-4 rounded-full text-xs font-bold bakery-btn-primary inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>{isSyncingOwner ? 'Đang đồng bộ...' : 'Đồng bộ Web ↔ App ngay'}</span>
            </button>
            <button
              type="button"
              disabled={checkingPwa}
              onClick={() => void handleCheckPwaUpdate()}
              className="h-9 px-4 rounded-full text-xs font-bold border border-[var(--tbgm-border)] bg-white/80 dark:bg-black/25 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingPwa ? 'animate-spin' : ''}`} />
              <span>{checkingPwa ? 'Đang kiểm tra...' : 'Cập nhật App (PWA)'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                triggerOpenUpdateNotice({
                  mode: pwaStatus?.updateAvailable ? 'update-available' : 'history',
                  targetVersion: pwaStatus?.pendingTargetVersion || undefined,
                  releaseVersion: pwaStatus?.latestReleaseVersion || CURRENT_RELEASE_VERSION,
                  releases: pwaStatus?.latestReleases,
                  buildVersion: pwaStatus?.appVersion,
                })
              }
              className="h-9 px-4 rounded-full text-xs font-bold border border-pink-300 bg-pink-100/85 hover:bg-pink-200/90 tbgm-permanent-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>📜 Chi tiết Update ({pwaStatus?.latestReleaseVersion || CURRENT_RELEASE_VERSION})</span>
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmClear}
        title="Chiếc hộp bánh này đã có dữ liệu..."
        message="Bạn có chắc chắn muốn đặt lại thư viện nhân vật về dữ liệu mẫu ban đầu không?"
        confirmLabel="Đặt lại"
        cancelLabel="Giữ lại"
        requireTwoStep
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          void clearAllData();
          setConfirmClear(false);
        }}
      />
    </div>
  );
};
