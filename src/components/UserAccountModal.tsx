import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Dices,
  Frame,
  ImagePlus,
  LogIn,
  LogOut,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  UserCircle2,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { AVATAR_FRAMES, AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';
import { DEFAULT_WEB_FONT_ID, getWebFontById, WEB_FONTS, type WebFontId } from '../data/fonts';
import {
  DEFAULT_TITLE_BANNER_FRAME_ID,
  getTitleBannerFrameById,
  TITLE_BANNER_FRAMES,
} from '../data/titleBannerFrames';
import { hexToHsl, hslToHex, normalizeHex, randomHexColor } from '../utils/colorTheme';
import { bakeryAudio } from '../utils/helpers';
import { EquippedAvatarWithFrame } from './EquippedAvatarWithFrame';
import {
  KUROMI_DEFAULT_AVATAR_PATH,
  resolveKuromiSafeAvatar,
  THEME_ROOM_BG_PATH,
} from './KuromiFaceLogo';
import {
  AoiHeartCrestAvatar,
  MYSTICAL_HEART_FRAMES,
} from './AoiHeartCrestAvatar';

const DEFAULT_SEAL_RING_SWATCHES = [
  '#818cf8',
  '#f472b6',
  '#c084fc',
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#1e293b',
];

const DEFAULT_TITLE_TEXT_SWATCHES = [
  '#432371',
  '#ffffff',
  '#1f1235',
  '#fff5fb',
  '#db2777',
  '#be123c',
  '#facc15',
  '#0f766e',
];

const DEFAULT_SEAL_CAPTION = 'GHÉ TIỆM MUA BÁNH';

function normalizeSealMotto(raw?: string): string {
  const clean = (raw || '').trim();
  if (
    !clean ||
    clean === 'KIRIYA AOI · AIKATSU' ||
    clean === 'CHẠM CON DẤU · GÕ CỬA NHÀ NHỎ'
  ) {
    return DEFAULT_SEAL_CAPTION;
  }
  return clean;
}

// Compress uploaded avatar image in-browser via HTML5 Canvas (zero backend/cloud quota)
async function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = Math.max(0, (img.height - side) / 3);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        try {
          const webp = canvas.toDataURL('image/webp', 0.84);
          if (webp.startsWith('data:image/webp')) {
            resolve(webp);
            return;
          }
        } catch {
          // Fallback to JPEG below
        }
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const UserAccountModal: React.FC = () => {
  const {
    userAccountStore,
    activeUserAccount,
    setUserAccountModalOpen,
    loginOrCreateDeviceAccount,
    updateActiveDeviceAccount,
    switchDeviceAccount,
    logoutDeviceAccount,
    deleteDeviceAccount,
    entertainment,
    updateEntertainment,
    setRoute,
    setActiveEntertainmentLocation,
    pushToast,
    sealBgmEnabled,
    setSealBgmEnabled,
    musicVolume,
    settings,
    updateSettings,
    isAdmin,
  } = useBakery();

  const [stage, setStage] = useState<'gate' | 'account'>('gate');
  const [knocking, setKnocking] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance'>('profile');
  const [creatingNew, setCreatingNew] = useState(!activeUserAccount);
  const [displayName, setDisplayName] = useState(activeUserAccount?.displayName || '');
  const [nickname, setNickname] = useState(activeUserAccount?.nickname || '');
  const [sealMotto, setSealMotto] = useState(
    normalizeSealMotto(activeUserAccount?.sealMotto)
  );
  const [avatarUrl, setAvatarUrl] = useState(
    resolveKuromiSafeAvatar(activeUserAccount?.avatarUrl)
  );
  const [frameId, setFrameId] = useState(activeUserAccount?.frameId || 'heart-aoi-mystic');
  const [uploading, setUploading] = useState(false);
  const [sealAudioUnlocked, setSealAudioUnlocked] = useState(() => bakeryAudio.isUnlocked());
  const [sealStyleOpen, setSealStyleOpen] = useState(false);
  const [sealStyleTab, setSealStyleTab] = useState<'color' | 'frame' | 'font'>('color');
  const sealStylePopoverRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const knockTimerRef = useRef<number | null>(null);

  const sealAppearance = settings.sealAppearance || {};
  const activeSealRingHex = normalizeHex(sealAppearance.ringColorHex || '') || '#818cf8';
  const hasCustomSealRing = Boolean(normalizeHex(sealAppearance.ringColorHex || ''));
  const sealRingHsl = hexToHsl(activeSealRingHex);
  const savedSealRingColors = Array.isArray(sealAppearance.savedRingColors)
    ? sealAppearance.savedRingColors
    : [];
  const activeSealFont = getWebFontById(sealAppearance.fontId || DEFAULT_WEB_FONT_ID);
  const activeTitleFrame = getTitleBannerFrameById(
    sealAppearance.titleFrameId || DEFAULT_TITLE_BANNER_FRAME_ID
  );
  const activeTitleTextHex =
    normalizeHex(sealAppearance.titleTextColorHex || '') || activeTitleFrame.defaultTextColor;
  const hasCustomTitleTextHex = Boolean(normalizeHex(sealAppearance.titleTextColorHex || ''));
  const savedTitleTextColors = Array.isArray(sealAppearance.savedTitleTextColors)
    ? sealAppearance.savedTitleTextColors
    : [];
  const titleFrameColorOpacity =
    typeof sealAppearance.titleFrameColorOpacity === 'number'
      ? Math.max(15, Math.min(100, sealAppearance.titleFrameColorOpacity))
      : 100;
  const [sealHexInput, setSealHexInput] = useState(activeSealRingHex);
  const [titleTextHexInput, setTitleTextHexInput] = useState(activeTitleTextHex);

  useEffect(() => {
    setSealHexInput(activeSealRingHex);
  }, [activeSealRingHex]);

  useEffect(() => {
    setTitleTextHexInput(activeTitleTextHex);
  }, [activeTitleTextHex]);

  useEffect(() => {
    if (!sealStyleOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        sealStylePopoverRef.current &&
        !sealStylePopoverRef.current.contains(e.target as Node)
      ) {
        setSealStyleOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSealStyleOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [sealStyleOpen]);

  const applySealRingColor = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        ringColorHex: normalized,
      },
    }));
  };

  const resetSealRingColor = () => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        ringColorHex: '',
      },
    }));
    pushToast('Đã khôi phục màu vòng tròn Con Dấu mặc định.', 'info');
  };

  const saveCurrentSealRingColor = () => {
    updateSettings((prev) => {
      const existing = prev.sealAppearance?.savedRingColors || [];
      if (existing.includes(activeSealRingHex)) return prev;
      return {
        ...prev,
        sealAppearance: {
          ...(prev.sealAppearance || {}),
          ringColorHex: activeSealRingHex,
          savedRingColors: [activeSealRingHex, ...existing].slice(0, 14),
        },
      };
    });
    pushToast(`Đã lưu màu vòng tròn ${activeSealRingHex.toUpperCase()} ✨`, 'sparkle');
  };

  const removeSavedSealRingColor = (hex: string) => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        savedRingColors: (prev.sealAppearance?.savedRingColors || []).filter((c) => c !== hex),
      },
    }));
  };

  const applyTitleFrame = (nextTitleFrameId: string) => {
    const frame = getTitleBannerFrameById(nextTitleFrameId);
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        titleFrameId: frame.id,
        titleTextColorHex: frame.defaultTextColor,
      },
    }));
  };

  const applyTitleTextColor = (hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        titleTextColorHex: normalized,
      },
    }));
  };

  const resetTitleTextColor = () => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        titleTextColorHex: '',
      },
    }));
  };

  const saveCurrentTitleTextColor = () => {
    updateSettings((prev) => {
      const existing = prev.sealAppearance?.savedTitleTextColors || [];
      if (existing.includes(activeTitleTextHex)) return prev;
      return {
        ...prev,
        sealAppearance: {
          ...(prev.sealAppearance || {}),
          titleTextColorHex: activeTitleTextHex,
          savedTitleTextColors: [activeTitleTextHex, ...existing].slice(0, 12),
        },
      };
    });
    pushToast(`Đã lưu màu chữ tiêu đề ${activeTitleTextHex.toUpperCase()} ✨`, 'sparkle');
  };

  const removeSavedTitleTextColor = (hex: string) => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        savedTitleTextColors: (prev.sealAppearance?.savedTitleTextColors || []).filter(
          (c) => c !== hex
        ),
      },
    }));
  };

  const applyTitleFrameOpacity = (val: number) => {
    const clamped = Math.max(15, Math.min(100, Math.round(val)));
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        titleFrameColorOpacity: clamped,
      },
    }));
  };

  const applySealFont = (fontId: WebFontId) => {
    updateSettings((prev) => ({
      ...prev,
      sealAppearance: {
        ...(prev.sealAppearance || {}),
        fontId,
      },
    }));
  };

  useEffect(() => {
    bakeryAudio.playBakeryBell('gate');
    return () => {
      if (knockTimerRef.current) {
        window.clearTimeout(knockTimerRef.current);
      }
      bakeryAudio.stopSealBgm();
    };
  }, []);

  useEffect(() => {
    if (!sealBgmEnabled) {
      bakeryAudio.stopSealBgm();
      return;
    }
    bakeryAudio.setVolume(musicVolume);
    bakeryAudio.startSealBgm();
    let cancelled = false;
    void bakeryAudio.unlock().then((unlocked) => {
      if (!cancelled) {
        setSealAudioUnlocked(unlocked);
      }
    });
    const unsub = bakeryAudio.onUnlockChange((unlocked) => {
      if (!cancelled) {
        setSealAudioUnlocked(unlocked);
      }
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [sealBgmEnabled, musicVolume]);

  useEffect(() => {
    if (!sealBgmEnabled || sealAudioUnlocked) return;
    const handleUnlock = () => {
      void bakeryAudio.unlock().then((unlocked) => {
        if (unlocked) setSealAudioUnlocked(true);
      });
    };
    const opts: AddEventListenerOptions = { capture: true, passive: true };
    window.addEventListener('pointerdown', handleUnlock, opts);
    window.addEventListener('touchstart', handleUnlock, opts);
    window.addEventListener('keydown', handleUnlock, opts);
    return () => {
      window.removeEventListener('pointerdown', handleUnlock, { capture: true });
      window.removeEventListener('touchstart', handleUnlock, { capture: true });
      window.removeEventListener('keydown', handleUnlock, { capture: true });
    };
  }, [sealBgmEnabled, sealAudioUnlocked]);

  useEffect(() => {
    if (activeUserAccount && !creatingNew) {
      setDisplayName(activeUserAccount.displayName);
      setNickname(activeUserAccount.nickname);
      setSealMotto(normalizeSealMotto(activeUserAccount.sealMotto));
      setAvatarUrl(resolveKuromiSafeAvatar(activeUserAccount.avatarUrl));
      setFrameId(activeUserAccount.frameId || 'heart-aoi-mystic');
    } else if (!activeUserAccount) {
      setCreatingNew(true);
    }
  }, [activeUserAccount, creatingNew]);

  const ownedCatalogFrames = AVATAR_FRAMES.filter((f) =>
    (entertainment.ownedAvatarFrames || []).includes(f.id)
  ).sort((a, b) => a.number - b.number);

  const handleKnockSeal = () => {
    if (knocking) return;
    setKnocking(true);
    void bakeryAudio.unlock();
    bakeryAudio.playBakeryBell('gate');
    if (knockTimerRef.current) window.clearTimeout(knockTimerRef.current);
    knockTimerRef.current = window.setTimeout(() => {
      setKnocking(false);
      setStage('account');
    }, 220);
  };

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP...).', 'error');
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressAvatarFile(file);
      setAvatarUrl(dataUrl);
      if (activeUserAccount && !creatingNew) {
        updateActiveDeviceAccount({ avatarUrl: dataUrl });
        pushToast('Đã cập nhật ảnh đại diện mới trên thiết bị! ✨', 'sparkle');
      }
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Không thể tải ảnh đại diện.',
        'error'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSelectFrame = (nextFrameId: string) => {
    const isCatalogFrame = AVATAR_FRAMES_BY_ID.has(nextFrameId);
    if (isCatalogFrame) {
      const isAlreadySelected =
        frameId === nextFrameId || entertainment.equippedAvatarFrameId === nextFrameId;
      const targetFrame = isAlreadySelected ? 'heart-aoi-mystic' : nextFrameId;
      const targetShopFrame = isAlreadySelected ? null : nextFrameId;
      setFrameId(targetFrame);
      if (activeUserAccount && !creatingNew) {
        updateActiveDeviceAccount({ frameId: targetFrame });
      }
      updateEntertainment((prev) => ({
        ...prev,
        equippedAvatarFrameId: targetShopFrame,
      }));
      pushToast(
        isAlreadySelected
          ? 'Đã gỡ khung ảnh đại diện đang đeo.'
          : 'Đã trang bị khung ảnh đại diện đã mua! 💙💜',
        'sparkle'
      );
      return;
    }

    setFrameId(nextFrameId);
    if (activeUserAccount && !creatingNew) {
      updateActiveDeviceAccount({ frameId: nextFrameId });
      pushToast('Đã đổi màu viền Con Dấu 3D! 💙💜', 'sparkle');
    }
  };

  const handleResetKuromiAvatar = () => {
    setAvatarUrl(KUROMI_DEFAULT_AVATAR_PATH);
    if (activeUserAccount && !creatingNew) {
      updateActiveDeviceAccount({ avatarUrl: KUROMI_DEFAULT_AVATAR_PATH });
      pushToast('Đã đặt logo mặt Kuromi vào nút Con Dấu! 🖤💜', 'sparkle');
    }
  };

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) {
      pushToast('Vui lòng nhập tên hiển thị hoặc biệt danh của bạn nhé!', 'error');
      return;
    }

    const cleanMotto = isAdmin
      ? sealMotto.trim() || DEFAULT_SEAL_CAPTION
      : DEFAULT_SEAL_CAPTION;

    if (activeUserAccount && !creatingNew) {
      updateActiveDeviceAccount({
        displayName: cleanName,
        nickname,
        avatarUrl,
        frameId,
        sealMotto: cleanMotto,
      });
      pushToast(`Đã lưu hồ sơ "${cleanName}" tự động trên thiết bị! 💙💜`, 'sparkle');
      setUserAccountModalOpen(false);
      return;
    }

    const created = loginOrCreateDeviceAccount({
      displayName: cleanName,
      nickname,
      avatarUrl,
      frameId,
      sealMotto: cleanMotto,
    });
    if (created) {
      setCreatingNew(false);
      setUserAccountModalOpen(false);
    }
  };

  const handleStartNewAccount = () => {
    setCreatingNew(true);
    setDisplayName('');
    setNickname('');
    setSealMotto(DEFAULT_SEAL_CAPTION);
    setAvatarUrl(KUROMI_DEFAULT_AVATAR_PATH);
    setFrameId('heart-aoi-mystic');
    setActiveTab('profile');
  };

  const gateCaption = (sealMotto || DEFAULT_SEAL_CAPTION).trim().toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#f6edff] text-[#2e1e4b] tbgm-surface-keep-colors"
      role="dialog"
      aria-modal="true"
      aria-label="Cổng Con Dấu & Tài Khoản Thiết Bị"
    >
      {/* Full-Bleed Bright Pastel Starry Room Theme Backdrop (Permanently fixed for both Owner & Guest users) */}
      <div
        className="fixed inset-0 bg-cover bg-center opacity-100 brightness-110 saturate-105 pointer-events-none"
        style={{
          backgroundImage: `url('${THEME_ROOM_BG_PATH}')`,
        }}
        aria-hidden="true"
      />
      {/* Airy Light Pastel Highlight Veil (keeps starry room crisp & bright) */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.06) 0%, rgba(248, 238, 255, 0.16) 62%, rgba(235, 218, 255, 0.28) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Soft Luminous Pastel Bokeh Glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 72% 28%, rgba(255, 240, 252, 0.26), transparent 52%), radial-gradient(ellipse at 26% 72%, rgba(224, 242, 254, 0.22), transparent 52%)',
        }}
        aria-hidden="true"
      />

      {/* Delicate Pastel Hairline Vertical Lines & Luminous Center Spine */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Left Hairline Pair */}
        <div className="absolute top-0 bottom-0 left-[4%] sm:left-[4.5%] w-px bg-white/45" />
        <div className="absolute top-0 bottom-0 left-[7%] sm:left-[7.2%] w-px bg-purple-300/25" />

        {/* Right Hairline Pair */}
        <div className="absolute top-0 bottom-0 right-[4%] sm:right-[4.5%] w-px bg-white/45" />
        <div className="absolute top-0 bottom-0 right-[7%] sm:right-[7.2%] w-px bg-purple-300/25" />

        {/* Center Subtle Editorial Box Behind Upper Frame */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[min(640px,84vw)] h-[34vh] border-x border-b border-white/40" />

        {/* Luminous Center Vertical Light Beam Behind Seal & Caption */}
        <div
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.55) 38%, rgba(216,180,254,0.85) 66%, rgba(255,255,255,0.55) 88%, rgba(255,255,255,0.1) 100%)',
          }}
        />
        <div
          className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-28 h-56 rounded-full blur-2xl opacity-45"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.72) 0%, rgba(216,180,254,0.38) 55%, transparent 100%)',
          }}
        />

        {/* Ambient Floating Pearl Bokeh Dots & Delicate X Sparkles */}
        <span className="absolute top-[50%] left-[20%] w-2.5 h-2.5 rounded-full bg-white/90 shadow-[0_0_12px_rgba(255,255,255,0.95)]" />
        <span className="absolute top-[18%] left-[28%] w-2 h-2 rounded-full bg-purple-200/90 shadow-[0_0_10px_rgba(192,132,252,0.75)]" />
        <span className="absolute bottom-[16%] right-[19%] w-2.5 h-2.5 rounded-full bg-white/90 shadow-[0_0_12px_rgba(192,132,252,0.8)]" />
        <span className="absolute top-[33%] right-[10%] text-purple-400/70 text-base font-light select-none">
          ×
        </span>
        <span className="absolute bottom-[25%] right-[26%] text-purple-400/60 text-sm font-light select-none">
          ×
        </span>
        <span className="absolute bottom-[6%] left-[6.5%] text-purple-400/65 text-sm font-light select-none">
          ×
        </span>
      </div>

      {/* Top-Left Con Dấu Controls Stack: Nhạc Con Dấu + Bảng màu, Vòng phép & Font chữ */}
      <div
        ref={sealStylePopoverRef}
        className="fixed top-4 left-4 z-30 flex flex-col items-start gap-2"
      >
        <button
          type="button"
          onClick={() => {
            const next = !sealBgmEnabled;
            setSealBgmEnabled(next);
            if (next) {
              void bakeryAudio.unlock().then((unlocked) => {
                setSealAudioUnlocked(unlocked);
              });
              bakeryAudio.setVolume(musicVolume);
              bakeryAudio.startSealBgm();
            } else {
              bakeryAudio.stopSealBgm();
            }
          }}
          aria-label={sealBgmEnabled ? 'Tắt nhạc nền Con Dấu' : 'Bật nhạc nền Con Dấu'}
          title={sealBgmEnabled ? 'Nhạc nền Con Dấu đang bật' : 'Nhạc nền Con Dấu đang tắt'}
          className="h-10 px-3.5 rounded-full bg-white/88 hover:bg-white border border-purple-200 text-[#3b1d68] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer backdrop-blur-md shadow-md transition-colors"
        >
          {sealBgmEnabled ? (
            <Volume2
              className={`w-4 h-4 text-[#6d28d9] shrink-0 ${
                sealAudioUnlocked ? 'animate-pulse' : ''
              }`}
            />
          ) : (
            <VolumeX className="w-4 h-4 text-purple-400 shrink-0" />
          )}
          <span>
            {!sealBgmEnabled
              ? 'Tắt nhạc'
              : sealAudioUnlocked
                ? 'Nhạc Con Dấu'
                : 'Chạm bật nhạc'}
          </span>
        </button>

        {/* Unlimited Outer Circle Color Palette, Magic Circles & Font Button right beneath Nhạc Con Dấu */}
        <button
          type="button"
          onClick={() => setSealStyleOpen((v) => !v)}
          aria-expanded={sealStyleOpen}
          aria-label="Mở bảng màu không giới hạn, vòng phép và font chữ Con Dấu"
          title="Đổi màu vòng tròn Con Dấu, chọn vòng phép & font chữ"
          className={`h-10 px-3.5 rounded-full border text-[#3b1d68] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer backdrop-blur-md shadow-md transition-colors ${
            sealStyleOpen
              ? 'bg-white border-purple-400 ring-2 ring-purple-300/60'
              : 'bg-white/88 hover:bg-white border-purple-200'
          }`}
        >
          <span
            className="w-3.5 h-3.5 rounded-full border border-purple-300 shadow-xs shrink-0"
            style={{ backgroundColor: activeSealRingHex }}
            aria-hidden="true"
          />
          <Palette className="w-3.5 h-3.5 text-[#6d28d9] shrink-0" />
          <span>Bảng màu &amp; Font</span>
        </button>

        {sealStyleOpen && (
          <div className="w-[316px] sm:w-[348px] max-w-[calc(100vw-2rem)] max-h-[72dvh] overflow-y-auto rounded-3xl bg-white/95 border border-purple-200/95 p-3.5 shadow-[0_18px_48px_rgba(88,28,135,0.28)] text-[#2e1e4b] tbgm-surface-keep-colors space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-purple-100">
              <div className="flex items-center gap-1.5 min-w-0">
                <Palette className="w-4 h-4 text-[#6d28d9] shrink-0" />
                <span className="text-xs font-extrabold text-[#3b1d68] truncate">
                  Con Dấu: Màu, Khung &amp; Font
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSealStyleOpen(false)}
                aria-label="Đóng bảng tuỳ chỉnh Con Dấu"
                className="w-7 h-7 rounded-full bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3 Mode Tabs: Color, Title Frame Style, Font */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-purple-50/90 border border-purple-100">
              <button
                type="button"
                onClick={() => setSealStyleTab('color')}
                className={`h-8 px-1.5 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'color'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <Palette className="w-3 h-3 shrink-0" />
                <span className="truncate">Màu sắc</span>
              </button>
              <button
                type="button"
                onClick={() => setSealStyleTab('frame')}
                className={`h-8 px-1.5 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'frame'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <Frame className="w-3 h-3 shrink-0" />
                <span className="truncate">Kiểu khung</span>
              </button>
              <button
                type="button"
                onClick={() => setSealStyleTab('font')}
                className={`h-8 px-1.5 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sealStyleTab === 'font'
                    ? 'bg-[#6d28d9] text-white shadow-xs'
                    : 'text-[#4c1d95] hover:bg-white/70'
                }`}
              >
                <Type className="w-3 h-3 shrink-0" />
                <span className="truncate">Font chữ</span>
              </button>
            </div>

            {sealStyleTab === 'color' ? (
              <div className="space-y-3">
                {/* Title Text Color Picker ("GHÉ TIỆM MUA BÁNH") */}
                <div className="p-2.5 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#3b1d68]">
                    <span>Màu chữ “{gateCaption}”</span>
                    {hasCustomTitleTextHex && (
                      <button
                        type="button"
                        onClick={resetTitleTextColor}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Theo khung</span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <label
                      className="relative w-9 h-9 rounded-xl border-2 border-purple-200 overflow-hidden shadow-xs cursor-pointer shrink-0"
                      style={{ backgroundColor: activeTitleTextHex }}
                      title="Chọn màu chữ tiêu đề bất kỳ"
                    >
                      <input
                        type="color"
                        value={activeTitleTextHex}
                        onChange={(e) => applyTitleTextColor(e.target.value)}
                        aria-label="Chọn màu chữ khung tiêu đề"
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                    <input
                      type="text"
                      value={titleTextHexInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTitleTextHexInput(val);
                        const norm = normalizeHex(val);
                        if (norm) applyTitleTextColor(norm);
                      }}
                      placeholder="#432371"
                      maxLength={7}
                      aria-label="Nhập mã HEX màu chữ tiêu đề"
                      className="flex-1 min-w-0 h-8 px-2 rounded-xl border border-purple-200 bg-white text-[11px] font-mono font-bold uppercase text-[#2e1e4b] outline-none focus:border-purple-500"
                    />
                    <button
                      type="button"
                      onClick={() => applyTitleTextColor(randomHexColor())}
                      title="Màu chữ ngẫu nhiên"
                      aria-label="Chọn màu chữ tiêu đề ngẫu nhiên"
                      className="w-8 h-8 rounded-xl border border-purple-200 bg-white hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Dices className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={saveCurrentTitleTextColor}
                      title="Lưu màu chữ này"
                      aria-label="Lưu màu chữ hiện tại"
                      className="w-8 h-8 rounded-xl border border-purple-200 bg-white hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEFAULT_TITLE_TEXT_SWATCHES.map((hex) => {
                      const selected = activeTitleTextHex.toLowerCase() === hex.toLowerCase();
                      const isLight = ['#ffffff', '#fff5fb', '#facc15'].includes(hex.toLowerCase());
                      return (
                        <button
                          key={`title-swatch-${hex}`}
                          type="button"
                          onClick={() => applyTitleTextColor(hex)}
                          title={hex.toUpperCase()}
                          aria-label={`Chọn màu chữ ${hex}`}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                            selected ? 'border-[#3b1d68] scale-110 shadow-sm' : 'border-purple-200/90 shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        >
                          {selected && (
                            <Check
                              className={`w-3 h-3 ${isLight ? 'text-[#2e1e4b]' : 'text-white'}`}
                            />
                          )}
                        </button>
                      );
                    })}
                    {savedTitleTextColors.map((hex) => (
                      <div key={`saved-title-${hex}`} className="relative group">
                        <button
                          type="button"
                          onClick={() => applyTitleTextColor(hex)}
                          title={hex.toUpperCase()}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                            activeTitleTextHex.toLowerCase() === hex.toLowerCase()
                              ? 'border-[#3b1d68]'
                              : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                        <button
                          type="button"
                          onClick={() => removeSavedTitleTextColor(hex)}
                          aria-label={`Xoá màu chữ ${hex}`}
                          className="hidden group-hover:flex absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white items-center justify-center text-[8px] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Con Dấu Outer Circle Color Wheel + Direct Hex + Random + Save */}
                <div className="text-[11px] font-extrabold text-[#3b1d68] pt-1 border-t border-purple-100">
                  Màu vòng tròn ngoài Con Dấu
                </div>
                <div className="flex items-center gap-2">
                  <label
                    className="relative w-10 h-10 rounded-2xl border-2 border-purple-200 overflow-hidden shadow-xs cursor-pointer shrink-0"
                    style={{ backgroundColor: activeSealRingHex }}
                    title="Chọn màu bất kỳ không giới hạn"
                  >
                    <input
                      type="color"
                      value={activeSealRingHex}
                      onChange={(e) => applySealRingColor(e.target.value)}
                      aria-label="Chọn màu vòng tròn ngoài Con Dấu"
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={sealHexInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSealHexInput(val);
                      const norm = normalizeHex(val);
                      if (norm) applySealRingColor(norm);
                    }}
                    placeholder="#818cf8"
                    maxLength={7}
                    aria-label="Nhập mã màu HEX"
                    className="flex-1 min-w-0 h-9 px-2.5 rounded-xl border border-purple-200 bg-white text-xs font-mono font-bold uppercase text-[#2e1e4b] outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => applySealRingColor(randomHexColor())}
                    title="Màu ngẫu nhiên"
                    aria-label="Chọn màu vòng tròn ngẫu nhiên"
                    className="w-9 h-9 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Dices className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={saveCurrentSealRingColor}
                    title="Lưu màu này vào bộ sưu tập"
                    aria-label="Lưu màu vòng tròn hiện tại"
                    className="w-9 h-9 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#4c1d95] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Unlimited HSL Sliders */}
                <div className="space-y-2 rounded-2xl bg-purple-50/75 border border-purple-100 p-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                      <span>Sắc độ (Hue)</span>
                      <span>{sealRingHsl.h}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      value={sealRingHsl.h}
                      onChange={(e) =>
                        applySealRingColor(
                          hslToHex(Number(e.target.value), Math.max(20, sealRingHsl.s), sealRingHsl.l)
                        )
                      }
                      aria-label="Chỉnh sắc độ màu vòng tròn Con Dấu"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                      <span>Độ tươi (Saturation)</span>
                      <span>{sealRingHsl.s}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sealRingHsl.s}
                      onChange={(e) =>
                        applySealRingColor(
                          hslToHex(sealRingHsl.h, Number(e.target.value), sealRingHsl.l)
                        )
                      }
                      aria-label="Chỉnh độ tươi màu vòng tròn Con Dấu"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex(sealRingHsl.h, 0, sealRingHsl.l)}, ${hslToHex(sealRingHsl.h, 100, sealRingHsl.l)})`,
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                      <span>Độ sáng (Lightness)</span>
                      <span>{sealRingHsl.l}%</span>
                    </div>
                    <input
                      type="range"
                      min={12}
                      max={88}
                      value={sealRingHsl.l}
                      onChange={(e) =>
                        applySealRingColor(
                          hslToHex(sealRingHsl.h, sealRingHsl.s, Number(e.target.value))
                        )
                      }
                      aria-label="Chỉnh độ sáng màu vòng tròn Con Dấu"
                      className="w-full h-2 rounded-full appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, ${hslToHex(sealRingHsl.h, sealRingHsl.s, 14)}, ${hslToHex(sealRingHsl.h, sealRingHsl.s, 52)}, ${hslToHex(sealRingHsl.h, sealRingHsl.s, 88)})`,
                      }}
                    />
                  </div>
                </div>

                {/* Quick Swatches */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                    <span>Màu gợi ý nhanh (đồng bộ vòng phép)</span>
                    {hasCustomSealRing && (
                      <button
                        type="button"
                        onClick={resetSealRingColor}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Mặc định</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DEFAULT_SEAL_RING_SWATCHES.map((hex) => {
                      const selected = hasCustomSealRing && activeSealRingHex === hex;
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => applySealRingColor(hex)}
                          title={hex.toUpperCase()}
                          aria-label={`Chọn màu ${hex}`}
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                            selected ? 'border-[#3b1d68] scale-110 shadow-sm' : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        >
                          {selected && <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* User Saved Custom Colors */}
                {savedSealRingColors.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-purple-100">
                    <div className="text-[10px] font-bold text-[#4c1d95]">
                      Màu đã lưu ({savedSealRingColors.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {savedSealRingColors.map((hex) => (
                        <div key={hex} className="relative group">
                          <button
                            type="button"
                            onClick={() => applySealRingColor(hex)}
                            title={hex.toUpperCase()}
                            className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-transform hover:scale-110 ${
                              activeSealRingHex === hex
                                ? 'border-[#3b1d68] scale-110'
                                : 'border-white shadow-xs'
                            }`}
                            style={{ backgroundColor: hex }}
                          >
                            {activeSealRingHex === hex && (
                              <Check className="w-3.5 h-3.5 text-white drop-shadow-xs" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSavedSealRingColor(hex)}
                            aria-label={`Xoá màu ${hex}`}
                            className="hidden group-hover:flex absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white items-center justify-center text-[9px] cursor-pointer shadow-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : sealStyleTab === 'frame' ? (
              <div className="space-y-2.5">
                {/* Color Intensity / Opacity Reduction Slider */}
                <div className="p-2.5 rounded-2xl bg-purple-50/80 border border-purple-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#3b1d68]">
                    <span>Giảm độ màu khung ({titleFrameColorOpacity}%)</span>
                    {titleFrameColorOpacity < 100 && (
                      <button
                        type="button"
                        onClick={() => applyTitleFrameOpacity(100)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>100%</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    step={5}
                    value={titleFrameColorOpacity}
                    onChange={(e) => applyTitleFrameOpacity(Number(e.target.value))}
                    aria-label="Giảm độ màu và độ đậm nền khung tiêu đề"
                    className="w-full h-2 rounded-full accent-[#6d28d9] cursor-pointer"
                  />
                  <div className="flex items-center justify-between gap-1">
                    {[100, 75, 50, 30].map((pct) => (
                      <button
                        key={`opacity-preset-${pct}`}
                        type="button"
                        onClick={() => applyTitleFrameOpacity(pct)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold cursor-pointer border transition-colors ${
                          titleFrameColorOpacity === pct
                            ? 'bg-[#6d28d9] text-white border-transparent'
                            : 'bg-white text-[#4c1d95] border-purple-200 hover:bg-purple-50'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick inline text color row while browsing frames */}
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[10px] font-bold text-[#4c1d95] truncate">
                    Đổi màu chữ theo khung:
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {['#ffffff', '#1f1235', '#fff5fb', '#db2777'].map((hex) => (
                      <button
                        key={`quick-frame-txt-${hex}`}
                        type="button"
                        onClick={() => applyTitleTextColor(hex)}
                        title={`Màu chữ ${hex}`}
                        className={`w-5 h-5 rounded-full border cursor-pointer ${
                          activeTitleTextHex.toLowerCase() === hex
                            ? 'border-[#6d28d9] scale-110 ring-1 ring-purple-400'
                            : 'border-purple-200'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <label
                      className="w-5 h-5 rounded-full border border-purple-300 overflow-hidden cursor-pointer relative"
                      style={{ backgroundColor: activeTitleTextHex }}
                      title="Chọn màu chữ bất kỳ"
                    >
                      <input
                        type="color"
                        value={activeTitleTextHex}
                        onChange={(e) => applyTitleTextColor(e.target.value)}
                        aria-label="Tuỳ chỉnh màu chữ khung"
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                {/* Banner Frame Gallery */}
                <div className="max-h-64 overflow-y-auto space-y-1.5 pr-0.5">
                  {TITLE_BANNER_FRAMES.map((frame) => {
                    const selected = activeTitleFrame.id === frame.id;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => applyTitleFrame(frame.id)}
                        className={`w-full text-left p-2 rounded-2xl border transition-colors cursor-pointer space-y-1.5 ${
                          selected
                            ? 'bg-purple-100/90 border-purple-400 ring-1 ring-purple-300'
                            : 'bg-purple-50/55 border-purple-100 hover:bg-purple-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#3b1d68] truncate">
                            {frame.name}
                          </span>
                          {selected && <Check className="w-3.5 h-3.5 text-[#6d28d9] shrink-0" />}
                        </div>
                        {frame.imageUrl ? (
                          <div className="w-full h-14 rounded-xl bg-white/85 border border-purple-100 flex items-center justify-center p-1 overflow-hidden">
                            <img
                              src={frame.imageUrl}
                              alt={frame.name}
                              loading="lazy"
                              className="max-w-full max-h-full object-contain"
                              style={{
                                opacity: titleFrameColorOpacity / 100,
                                filter: `saturate(${(0.25 + 0.75 * (titleFrameColorOpacity / 100)).toFixed(2)})`,
                              }}
                            />
                          </div>
                        ) : (
                          <div
                            className="w-full h-9 rounded-full border border-purple-200 flex items-center justify-center text-[10px] font-bold tracking-[0.14em] uppercase"
                            style={{
                              backgroundColor: `rgba(255, 255, 255, ${(0.88 * (titleFrameColorOpacity / 100)).toFixed(2)})`,
                              color: frame.defaultTextColor,
                            }}
                          >
                            {gateCaption}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-bold text-[#4c1d95]">
                  <span>Đang dùng: {activeSealFont.name}</span>
                  {activeSealFont.id !== DEFAULT_WEB_FONT_ID && (
                    <button
                      type="button"
                      onClick={() => applySealFont(DEFAULT_WEB_FONT_ID)}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6d28d9] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Mặc định</span>
                    </button>
                  )}
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1.5 pr-0.5">
                  {WEB_FONTS.map((font) => {
                    const selected = activeSealFont.id === font.id;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => applySealFont(font.id)}
                        className={`w-full text-left px-3 py-2 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          selected
                            ? 'bg-purple-100/90 border-purple-400 text-[#3b1d68]'
                            : 'bg-purple-50/55 border-purple-100 hover:bg-purple-50 text-[#2e1e4b]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div
                            className="text-xs font-bold truncate"
                            style={{ fontFamily: font.cssFamily }}
                          >
                            {gateCaption}
                          </div>
                          <div className="text-[10px] text-[#6b4d8a] truncate">
                            {font.name} · {font.description}
                          </div>
                        </div>
                        {selected && <Check className="w-4 h-4 text-[#6d28d9] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Top-Right Close Button */}
      <button
        type="button"
        onClick={() => setUserAccountModalOpen(false)}
        aria-label="Đóng cổng tài khoản"
        className="fixed top-4 right-4 z-30 min-w-[40px] min-h-[40px] rounded-full bg-white/88 hover:bg-white border border-purple-200 text-[#3b1d68] inline-flex items-center justify-center cursor-pointer backdrop-blur-md shadow-md transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {/* STAGE 1: BRIGHT PASTEL CON DẤU GATE */}
      {stage === 'gate' ? (
        <div className="relative z-20 flex flex-col items-center justify-center min-h-[100dvh] w-full px-5 py-12 text-center">
          {/* Centerpiece: Sapphire-Blue & Light-Purple Halo Frame with Kuromi + Overlapping 3D Kuromi Con Dấu */}
          <AoiHeartCrestAvatar
            avatarUrl={avatarUrl}
            frameId={frameId}
            displayName={displayName || 'Kuromi'}
            sealMotto={gateCaption}
            size="gate"
            showSeal
            sealInteractive
            sealKnocking={knocking}
            onSealClick={handleKnockSeal}
          />

          {/* Title Frame Beneath Con Dấu (Default Frosted Pill OR Custom Stylized Banner Frame) */}
          {activeTitleFrame.imageUrl ? (
            <button
              type="button"
              onClick={handleKnockSeal}
              className="relative z-20 mt-1.5 sm:mt-2 mx-auto inline-flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-2xl"
              aria-label={gateCaption}
            >
              <div className="relative inline-block w-[300px] sm:w-[376px] max-w-[90vw]">
                <img
                  src={activeTitleFrame.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="block w-full h-auto pointer-events-none select-none"
                  style={{
                    opacity: titleFrameColorOpacity / 100,
                    filter: `saturate(${(0.25 + 0.75 * (titleFrameColorOpacity / 100)).toFixed(2)}) drop-shadow(0 8px 20px rgba(88, 28, 135, 0.24))`,
                  }}
                />
                <div
                  style={{
                    top: `${activeTitleFrame.textBox?.topPct ?? 24}%`,
                    right: `${activeTitleFrame.textBox?.rightPct ?? 12}%`,
                    bottom: `${activeTitleFrame.textBox?.bottomPct ?? 24}%`,
                    left: `${activeTitleFrame.textBox?.leftPct ?? 18}%`,
                    fontFamily: activeSealFont.cssFamily,
                    color: activeTitleTextHex,
                  }}
                  className="absolute flex items-center justify-center text-center pointer-events-none select-none px-1"
                >
                  <span className="w-full text-center leading-tight text-[10.5px] sm:text-[13px] font-extrabold tracking-[0.09em] uppercase line-clamp-2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]">
                    {gateCaption}
                  </span>
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleKnockSeal}
              style={{
                fontFamily: activeSealFont.cssFamily,
                color: activeTitleTextHex,
                backgroundColor: `rgba(255, 255, 255, ${(0.85 * (titleFrameColorOpacity / 100)).toFixed(2)})`,
              }}
              className="relative z-20 mt-1.5 sm:mt-2 px-5 py-2 rounded-full border border-purple-200/90 text-xs sm:text-base font-bold tracking-[0.2em] uppercase transition-all cursor-pointer shadow-[0_6px_22px_rgba(124,90,178,0.22)] backdrop-blur-md hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            >
              {gateCaption}
            </button>
          )}

          {/* Subtle Whisper Badge Showing Active Device Account If Already Logged In */}
          {activeUserAccount && (
            <div
              style={{ fontFamily: activeSealFont.cssFamily }}
              className="relative z-20 mt-1.5 px-3 py-0.5 rounded-full bg-white/75 border border-purple-200/70 text-[11px] sm:text-xs font-semibold tracking-[0.08em] text-[#5b21b6] backdrop-blur-sm"
            >
              {activeUserAccount.displayName}
              {activeUserAccount.nickname
                ? ` · @${activeUserAccount.nickname.replace(/^@/, '')}`
                : ''}
            </div>
          )}
        </div>
      ) : (
        /* STAGE 2: BRIGHT LUMINOUS FROSTED PASTEL GLASS MODAL */
        <div className="relative z-20 w-full max-w-xl my-6 mx-3 sm:mx-5 max-h-[92dvh] rounded-3xl border border-white/90 text-[#2e1e4b] shadow-[0_20px_60px_rgba(124,90,178,0.24)] flex flex-col overflow-hidden bg-white/60 backdrop-blur-xl">
          {/* Top Navigation Strip */}
          <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center justify-between gap-2 border-b border-purple-200/75 bg-white/35 shrink-0">
            <button
              type="button"
              onClick={() => setStage('gate')}
              className="min-h-[38px] px-3 rounded-xl bg-white/88 hover:bg-white border border-purple-200/90 text-xs font-bold text-[#3b1d68] inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Xem Con Dấu</span>
            </button>
            {activeUserAccount && !creatingNew && (
              <>
                <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#4c1d95] truncate">
                  Hồ Sơ Thiết Bị
                </div>
                <div className="w-[72px] sm:w-[92px] shrink-0" aria-hidden="true" />
              </>
            )}
          </div>

          {/* Live Circular Halo + 3D Con Dấu Preview Header */}
          <div className="px-5 pt-4 pb-3 flex flex-col items-center text-center shrink-0 bg-gradient-to-b from-white/55 via-purple-50/35 to-transparent">
              <AoiHeartCrestAvatar
                avatarUrl={avatarUrl}
                frameId={frameId}
                displayName={displayName || 'Kuromi'}
                sealMotto={gateCaption}
                size="lg"
                showSeal
              />
              <div className="mt-2 space-y-0.5">
                <div className="text-base sm:text-lg font-display font-bold text-[#2e1e4b]">
                  {displayName.trim() || 'Khách Mơ Mộng'}
                </div>
                <div className="text-xs text-[#5b21b6] font-semibold">
                  {nickname.trim()
                    ? `@${nickname.trim().replace(/^@/, '')}`
                    : 'Không mật khẩu · Tự động lưu trên thiết bị này'}
                </div>
              </div>
          </div>

          {/* Clean 2-Tab Switcher inside Con Dấu */}
          <div className="px-4 sm:px-5 pt-3 pb-3 shrink-0">
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/70 border border-purple-200/85 shadow-xs"
              role="tablist"
              aria-label="Mục cài đặt tài khoản"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'profile'}
                onClick={() => setActiveTab('profile')}
                className={`min-h-[38px] px-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer inline-flex items-center justify-center gap-1 ${
                  activeTab === 'profile'
                    ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white shadow-sm'
                    : 'text-[#4c1d95] hover:bg-white/80'
                }`}
              >
                <UserCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Tài Khoản</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'appearance'}
                onClick={() => setActiveTab('appearance')}
                className={`min-h-[38px] px-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer inline-flex items-center justify-center gap-1 ${
                  activeTab === 'appearance'
                    ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white shadow-sm'
                    : 'text-[#4c1d95] hover:bg-white/80'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Ảnh &amp; Khung</span>
              </button>
            </div>
          </div>

          {/* Scrollable Form / Appearance Body */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 pb-5 space-y-5">
            {activeTab === 'profile' ? (
              <>
                <form onSubmit={handleSubmitProfile} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="device-account-name"
                      className="block text-xs font-bold text-[#3b1d68]"
                    >
                      Tên hiển thị (không cần mật khẩu)
                    </label>
                    <input
                      id="device-account-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nhập tên hoặc biệt danh bạn muốn dùng..."
                      maxLength={40}
                      className="w-full h-11 px-3.5 rounded-xl border border-purple-200/90 bg-white/88 text-sm text-[#2e1e4b] placeholder:text-purple-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300/40"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:items-end">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="device-account-nickname"
                        className="block text-xs font-bold text-[#3b1d68]"
                      >
                        Biệt danh / Danh hiệu (tùy chọn)
                      </label>
                      <input
                        id="device-account-nickname"
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="VD: Ngôi Sao Tím, Kuromi..."
                        maxLength={40}
                        className="w-full h-11 px-3.5 rounded-xl border border-purple-200/90 bg-white/88 text-sm text-[#2e1e4b] placeholder:text-purple-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300/40"
                      />
                    </div>
                    {isAdmin ? (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="device-account-motto"
                          className="block text-xs font-bold text-[#3b1d68]"
                        >
                          Dòng chữ dưới Con Dấu
                        </label>
                        <input
                          id="device-account-motto"
                          type="text"
                          value={sealMotto}
                          onChange={(e) => setSealMotto(e.target.value)}
                          placeholder={DEFAULT_SEAL_CAPTION}
                          maxLength={46}
                          className="w-full h-11 px-3.5 rounded-xl border border-purple-200/90 bg-white/88 text-sm text-[#2e1e4b] placeholder:text-purple-400 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-300/40"
                        />
                      </div>
                    ) : (
                      <button
                        type="submit"
                        className="w-full min-h-[44px] h-11 px-3.5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white text-xs sm:text-[13px] font-bold shadow-md shadow-purple-400/30 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
                      >
                        {activeUserAccount && !creatingNew ? (
                          <>
                            <Check className="w-4 h-4 shrink-0" />
                            <span>Lưu &amp; Ghé Tiệm Mua Bánh</span>
                          </>
                        ) : (
                          <>
                            <LogIn className="w-4 h-4 shrink-0" />
                            <span>Ghé Tiệm Mua Bánh · Lưu Thiết Bị</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {(isAdmin || activeUserAccount) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {isAdmin && (
                        <button
                          type="submit"
                          className="flex-1 min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white text-sm font-bold shadow-md shadow-purple-400/30 inline-flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap"
                        >
                          {activeUserAccount && !creatingNew ? (
                            <>
                              <Check className="w-4 h-4 shrink-0" />
                              <span>Lưu &amp; Ghé Tiệm Mua Bánh</span>
                            </>
                          ) : (
                            <>
                              <LogIn className="w-4 h-4 shrink-0" />
                              <span>Ghé Tiệm Mua Bánh · Lưu Thiết Bị</span>
                            </>
                          )}
                        </button>
                      )}

                      {activeUserAccount && !creatingNew && (
                        <button
                          type="button"
                          onClick={logoutDeviceAccount}
                          className={`min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                            !isAdmin ? 'w-full sm:w-auto' : ''
                          }`}
                        >
                          <LogOut className="w-3.5 h-3.5 shrink-0" />
                          <span>Đăng xuất</span>
                        </button>
                      )}

                      {creatingNew && activeUserAccount && (
                        <button
                          type="button"
                          onClick={() => setCreatingNew(false)}
                          className={`min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold cursor-pointer whitespace-nowrap ${
                            !isAdmin ? 'w-full sm:w-auto' : ''
                          }`}
                        >
                          Quay lại hồ sơ
                        </button>
                      )}
                    </div>
                  )}
                </form>

                {/* Saved Device Accounts List */}
                {userAccountStore.accounts.length > 0 && (
                  <div className="pt-4 border-t border-purple-200/75 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#3b1d68]">
                        Tài khoản đã tự động lưu trên thiết bị ({userAccountStore.accounts.length})
                      </h3>
                      {!creatingNew && (
                        <button
                          type="button"
                          onClick={handleStartNewAccount}
                          className="text-xs font-bold text-[#7c3aed] hover:text-[#5b21b6] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Tạo thêm</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {userAccountStore.accounts.map((acc) => {
                        const isCurrent = acc.id === activeUserAccount?.id && !creatingNew;
                        return (
                          <div
                            key={acc.id}
                            className={`flex items-center justify-between gap-2.5 p-2.5 rounded-2xl border transition-colors ${
                              isCurrent
                                ? 'border-purple-400 bg-purple-50/90 ring-2 ring-purple-300/40'
                                : 'border-purple-200/80 bg-white/85 hover:bg-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setCreatingNew(false);
                                switchDeviceAccount(acc.id);
                                setUserAccountModalOpen(false);
                              }}
                              className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
                            >
                              <AoiHeartCrestAvatar
                                avatarUrl={acc.avatarUrl}
                                frameId={acc.frameId}
                                displayName={acc.displayName}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-bold truncate text-[#2e1e4b]">
                                  {acc.displayName}
                                </div>
                                <div className="text-xs text-[#6d28d9] truncate">
                                  {acc.nickname ? `@${acc.nickname.replace(/^@/, '')} · ` : ''}
                                  {isCurrent ? 'Đang đăng nhập' : 'Chạm để vào ngay'}
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteDeviceAccount(acc.id)}
                              aria-label={`Gỡ tài khoản ${acc.displayName}`}
                              title="Gỡ tài khoản khỏi thiết bị"
                              className="min-w-[36px] min-h-[36px] rounded-xl text-rose-500 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-5">
                {/* Avatar Upload Section */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#3b1d68]">
                      Ảnh đại diện trong Con Dấu
                    </h3>
                    <span className="text-[11px] font-medium text-[#6d28d9]">
                      Lưu trực tiếp trên máy · Không tốn dung lượng mạng
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleUploadAvatar(e)}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 whitespace-nowrap"
                    >
                      <ImagePlus className="w-4 h-4 shrink-0" />
                      <span>{uploading ? 'Đang xử lý ảnh...' : 'Tải ảnh đại diện từ máy'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetKuromiAvatar}
                      className="min-h-[44px] px-3.5 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      <span>Dùng logo mặt Kuromi</span>
                    </button>
                  </div>
                </div>

                {/* Mystical Blue–Light Purple 3D Con Dấu Color Variants */}
                <div className="space-y-2.5 pt-3 border-t border-purple-200/75">
                  <h3 className="text-xs font-bold text-[#3b1d68]">
                    Màu Viền Con Dấu 3D
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {MYSTICAL_HEART_FRAMES.map((preset) => {
                      const selected = frameId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectFrame(preset.id)}
                          className={`p-3 rounded-2xl border text-left flex flex-col items-center gap-2 transition-all cursor-pointer ${
                            selected
                              ? 'border-purple-500 bg-purple-50/95 ring-2 ring-purple-300/50 shadow-md'
                              : 'border-purple-200/85 bg-white/82 hover:bg-white hover:border-purple-300'
                          }`}
                        >
                          <AoiHeartCrestAvatar
                            avatarUrl={avatarUrl}
                            frameId={preset.id}
                            displayName={displayName || 'Kuromi'}
                            size="md"
                            showSeal
                          />
                          <div className="text-center w-full">
                            <div className="text-xs font-bold text-[#2e1e4b] truncate">
                              {preset.name}
                            </div>
                            <div className="text-[11px] font-medium text-[#6d28d9] truncate">
                              {selected ? 'Đang dùng' : preset.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Owned Bakery Shop Avatar Frames */}
                <div className="space-y-2.5 pt-3 border-t border-purple-200/75">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-xs font-bold text-[#3b1d68]">
                      Khung Ảnh Đại Diện Đã Sở Hữu ({ownedCatalogFrames.length})
                    </h3>
                    <div className="flex items-center gap-2">
                      {entertainment.equippedAvatarFrameId && (
                        <button
                          type="button"
                          onClick={() => {
                            if (AVATAR_FRAMES_BY_ID.has(frameId)) {
                              setFrameId('heart-aoi-mystic');
                              if (activeUserAccount && !creatingNew) {
                                updateActiveDeviceAccount({ frameId: 'heart-aoi-mystic' });
                              }
                            }
                            updateEntertainment((prev) => ({
                              ...prev,
                              equippedAvatarFrameId: null,
                            }));
                            pushToast('Đã gỡ khung ảnh đại diện đang đeo.', 'info');
                          }}
                          className="px-2.5 py-1 rounded-lg border border-purple-200 bg-white/90 hover:bg-white text-[11px] font-bold text-[#4c1d95] cursor-pointer"
                        >
                          Gỡ khung
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setUserAccountModalOpen(false);
                          setRoute('entertainment');
                          setActiveEntertainmentLocation('shop-khung-avatar');
                        }}
                        className="text-[11px] font-bold text-[#7c3aed] hover:text-[#5b21b6] hover:underline cursor-pointer"
                      >
                        Mở Shop Khung Avatar →
                      </button>
                    </div>
                  </div>

                  {ownedCatalogFrames.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {ownedCatalogFrames.map((item) => {
                        const selected =
                          frameId === item.id ||
                          entertainment.equippedAvatarFrameId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectFrame(item.id)}
                            className={`p-2.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                              selected
                                ? 'border-purple-500 bg-purple-50/95 ring-2 ring-purple-300/50 shadow-sm'
                                : 'border-purple-200/85 bg-white/82 hover:bg-white hover:border-purple-300'
                            }`}
                          >
                            <EquippedAvatarWithFrame
                              frameId={item.id}
                              avatarSrc={resolveKuromiSafeAvatar(avatarUrl)}
                              sizeClass="w-16 h-16"
                              alt={displayName || item.name}
                            />
                            <div className="flex items-center justify-center gap-1 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-extrabold bg-amber-100 border border-amber-300 text-[#2e1e4b]">
                                #{String(item.number).padStart(2, '0')}
                              </span>
                              {selected && (
                                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-600 text-white">
                                  Đang đeo
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-bold text-center line-clamp-2 w-full text-[#2e1e4b] leading-snug">
                              {item.name}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl border border-purple-200/80 bg-white/75 text-center space-y-2">
                      <p className="text-xs text-[#4c1d95] font-medium">
                        Chưa có khung đã mua nào trong bộ sưu tập thiết bị này. Hãy ghé Shop Khung Avatar trong Góc Giải Trí để sưu tầm hoặc kiểm tra lại nhé!
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setUserAccountModalOpen(false);
                          setRoute('entertainment');
                          setActiveEntertainmentLocation('shop-khung-avatar');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white text-xs font-bold cursor-pointer shadow-xs"
                      >
                        Ghé Shop Khung Avatar
                      </button>
                    </div>
                  )}
                </div>

                {!activeUserAccount && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white text-sm font-bold cursor-pointer shadow-sm"
                    >
                      Tiếp tục nhập tên để ghé tiệm mua bánh
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
