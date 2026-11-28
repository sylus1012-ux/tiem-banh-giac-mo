import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  LogIn,
  LogOut,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
  UserCircle2,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { AVATAR_FRAMES, AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';
import { bakeryAudio } from '../utils/helpers';
import { SquirrelThemePanel } from './SquirrelThemePanel';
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
  } = useBakery();

  const [stage, setStage] = useState<'gate' | 'account'>('gate');
  const [knocking, setKnocking] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'themes'>('profile');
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const knockTimerRef = useRef<number | null>(null);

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

    const cleanMotto = sealMotto.trim() || DEFAULT_SEAL_CAPTION;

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
      {/* Full-Bleed Bright Pastel Starry Room Theme Backdrop */}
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

      {/* Top-Left Con Ấn Background Music Toggle */}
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
        aria-label={sealBgmEnabled ? 'Tắt nhạc nền Con Ấn' : 'Bật nhạc nền Con Ấn'}
        title={sealBgmEnabled ? 'Nhạc nền Con Ấn đang bật' : 'Nhạc nền Con Ấn đang tắt'}
        className="fixed top-4 left-4 z-30 h-10 px-3.5 rounded-full bg-white/88 hover:bg-white border border-purple-200 text-[#3b1d68] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer backdrop-blur-md shadow-md transition-colors"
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
              ? 'Nhạc Con Ấn'
              : 'Chạm bật nhạc'}
        </span>
      </button>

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

          {/* Crisp Frosted Caption Pill Beneath the Con Dấu */}
          <button
            type="button"
            onClick={handleKnockSeal}
            className="mt-7 sm:mt-8 px-5 py-2 rounded-full bg-white/85 hover:bg-white border border-purple-200/90 text-xs sm:text-base font-bold tracking-[0.2em] uppercase text-[#432371] hover:text-[#6d28d9] transition-all cursor-pointer shadow-[0_6px_22px_rgba(124,90,178,0.22)] backdrop-blur-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            {gateCaption}
          </button>

          {/* Subtle Whisper Badge Showing Active Device Account If Already Logged In */}
          {activeUserAccount && (
            <div className="mt-2 px-3 py-0.5 rounded-full bg-white/75 border border-purple-200/70 text-[11px] sm:text-xs font-semibold tracking-[0.08em] text-[#5b21b6] backdrop-blur-sm">
              {activeUserAccount.displayName}
              {activeUserAccount.nickname
                ? ` · @${activeUserAccount.nickname.replace(/^@/, '')}`
                : ''}
            </div>
          )}

          {/* Quick entrance directly into Chọn Theme inside Con Dấu */}
          <button
            type="button"
            onClick={() => {
              void bakeryAudio.unlock();
              bakeryAudio.playBakeryBell('gate');
              setActiveTab('themes');
              setStage('account');
            }}
            className="mt-5 px-5 py-2 rounded-full bg-white/90 hover:bg-white border border-purple-300/85 text-xs font-bold text-[#5b21b6] shadow-md backdrop-blur-md inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <span>Chọn Theme</span>
          </button>
        </div>
      ) : (
        /* STAGE 2: BRIGHT LUMINOUS FROSTED PASTEL GLASS MODAL */
        <div
          className={`relative z-20 w-full max-w-xl my-6 mx-3 sm:mx-5 max-h-[92dvh] rounded-3xl border border-white/90 text-[#2e1e4b] shadow-[0_20px_60px_rgba(124,90,178,0.24)] flex flex-col overflow-hidden ${
            activeTab === 'themes'
              ? 'bg-white/30 backdrop-blur-md'
              : 'bg-white/60 backdrop-blur-xl'
          }`}
        >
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
            <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#4c1d95] truncate">
              {activeTab === 'themes'
                ? 'Chọn Theme'
                : activeUserAccount && !creatingNew
                  ? 'Hồ Sơ Thiết Bị'
                  : 'Ghé Tiệm Mua Bánh'}
            </div>
            <div className="w-[72px] sm:w-[92px] shrink-0" aria-hidden="true" />
          </div>

          {/* Live Circular Halo + 3D Con Dấu Preview Header (hidden in Chọn Theme tab for roomy 3-col grid) */}
          {activeTab !== 'themes' && (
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
          )}

          {/* Clean 3-Tab Switcher inside Con Dấu */}
          <div className="px-4 sm:px-5 pt-3 pb-3 shrink-0">
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/70 border border-purple-200/85 shadow-xs"
              role="tablist"
              aria-label="Mục cài đặt tài khoản và theme"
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
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'themes'}
                onClick={() => setActiveTab('themes')}
                className={`min-h-[38px] px-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all cursor-pointer inline-flex items-center justify-center gap-1 ${
                  activeTab === 'themes'
                    ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 text-white shadow-sm'
                    : 'text-[#4c1d95] hover:bg-white/80'
                }`}
              >
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span>Chọn Theme</span>
              </button>
            </div>
          </div>

          {/* Scrollable Form / Appearance / Themes Body */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 pb-5 space-y-5">
            {activeTab === 'themes' ? (
              <SquirrelThemePanel />
            ) : activeTab === 'profile' ? (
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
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

                    {activeUserAccount && !creatingNew && (
                      <button
                        type="button"
                        onClick={logoutDeviceAccount}
                        className="min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>Đăng xuất</span>
                      </button>
                    )}

                    {creatingNew && activeUserAccount && (
                      <button
                        type="button"
                        onClick={() => setCreatingNew(false)}
                        className="min-h-[44px] px-4 rounded-xl border border-purple-200 bg-white/88 hover:bg-white text-[#4c1d95] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Quay lại hồ sơ
                      </button>
                    )}
                  </div>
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
