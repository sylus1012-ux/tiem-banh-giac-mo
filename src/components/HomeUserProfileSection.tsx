import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Crown,
  Edit3,
  Frame,
  UserCircle2,
  X,
} from 'lucide-react';
import { useBakery } from '../context/BakeryContext';
import { AVATAR_FRAMES_BY_ID } from '../data/avatarFramesData';
import {
  CandyIcon,
  getTotalCandyCount,
  getTotalDreamCount,
  getTotalStarCount,
  KonpeitoIcon,
  StarIcon,
} from './KonpeitoIcon';
import { LiveUserAvatar } from './LiveUserAvatar';
import { getExpProgressInfo } from '../utils/levelSystem';
import { processAvatarFileToDataUrl } from '../utils/avatarUpload';

export const HomeUserProfileSection: React.FC = () => {
  const {
    isAdmin,
    entertainment,
    settings,
    activeUserAccount,
    updateSettings,
    updateActiveDeviceAccount,
    loginOrCreateDeviceAccount,
    setUserAccountModalOpen,
    pushToast,
  } = useBakery();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editing, setEditing] = useState(false);

  const currentDisplayName = useMemo(() => {
    if (isAdmin) {
      return (
        settings.profile?.displayName?.trim() ||
        activeUserAccount?.displayName?.trim() ||
        'Chủ Tiệm Bánh'
      );
    }
    return (
      activeUserAccount?.displayName?.trim() ||
      settings.profile?.displayName?.trim() ||
      'Khách Mơ Mộng'
    );
  }, [isAdmin, settings.profile?.displayName, activeUserAccount?.displayName]);

  const currentNickname = activeUserAccount?.nickname?.trim() || '';
  const currentBio = useMemo(() => {
    if (isAdmin) {
      return (
        settings.profile?.bio?.trim() ||
        activeUserAccount?.sealMotto?.trim() ||
        'Chủ tiệm nướng bánh ngọt và giữ gìn kho truyện giấc mơ.'
      );
    }
    return (
      activeUserAccount?.sealMotto?.trim() ||
      settings.profile?.bio?.trim() ||
      'Khám phá Tiệm Bánh Giấc Mơ & lưu giữ những câu chuyện ngọt ngào.'
    );
  }, [isAdmin, settings.profile?.bio, activeUserAccount?.sealMotto]);

  const [draftName, setDraftName] = useState(currentDisplayName);
  const [draftNickname, setDraftNickname] = useState(currentNickname);
  const [draftBio, setDraftBio] = useState(currentBio);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (!editing) {
      setDraftName(currentDisplayName);
      setDraftNickname(currentNickname);
      setDraftBio(currentBio);
    }
  }, [editing, currentDisplayName, currentNickname, currentBio]);

  const expInfo = useMemo(() => getExpProgressInfo(entertainment.exp), [entertainment.exp]);
  const totalDream = useMemo(() => getTotalDreamCount(entertainment), [entertainment]);
  const totalCandy = useMemo(() => getTotalCandyCount(entertainment), [entertainment]);
  const totalStar = useMemo(() => getTotalStarCount(entertainment), [entertainment]);

  const activeFrameId = entertainment.equippedAvatarFrameId || activeUserAccount?.frameId || null;
  const activeFrame = activeFrameId ? AVATAR_FRAMES_BY_ID.get(activeFrameId) : undefined;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim().slice(0, 40) || currentDisplayName;
    const cleanNick = draftNickname.trim().slice(0, 40);
    const cleanBio = draftBio.trim().slice(0, 120);

    if (activeUserAccount) {
      updateActiveDeviceAccount({
        displayName: cleanName,
        nickname: cleanNick,
        sealMotto: cleanBio.slice(0, 46) || activeUserAccount.sealMotto,
      });
    } else if (!isAdmin) {
      loginOrCreateDeviceAccount({
        displayName: cleanName,
        nickname: cleanNick,
        sealMotto: cleanBio.slice(0, 46) || 'GHÉ TIỆM MUA BÁNH',
      });
    }

    if (isAdmin) {
      updateSettings(
        (prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            displayName: cleanName,
            bio: cleanBio || prev.profile.bio,
          },
        }),
        true
      );
    } else if (activeUserAccount) {
      // Also reflect local display in non-admin guest profile cache if desired
      try {
        window.localStorage.setItem('tbgm_guest_bio_v1', cleanBio);
      } catch {
        // Ignore storage errors
      }
    }

    setEditing(false);
    pushToast('Đã lưu thông tin hồ sơ người dùng ♡', 'success');
  };

  const handleAvatarFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const dataUrl = await processAvatarFileToDataUrl(file);
      if (isAdmin) {
        updateSettings(
          (prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              avatar: dataUrl,
            },
          }),
          true
        );
      }
      if (activeUserAccount) {
        updateActiveDeviceAccount({ avatarUrl: dataUrl });
      } else if (!isAdmin) {
        loginOrCreateDeviceAccount({
          displayName: currentDisplayName,
          avatarUrl: dataUrl,
        });
      }
      pushToast('Đã cập nhật ảnh đại diện mới! ✨', 'sparkle');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Không thể tải ảnh đại diện từ thiết bị.',
        'error'
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <section
      aria-label="Khu Hồ Sơ Người Dùng"
      className="bakery-card rounded-3xl p-5 sm:p-7 border border-[var(--tbgm-border)] bg-gradient-to-br from-rose-50/90 via-white/95 to-purple-50/85 dark:from-zinc-900/95 dark:via-zinc-900/90 dark:to-purple-950/40 shadow-md"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarFileSelected}
      />

      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
        {/* Avatar + Frame + 4-corner Transparent Decor Preview */}
        <div className="flex flex-col items-center sm:items-start lg:items-center gap-3 shrink-0">
          <div className="relative p-3 sm:p-4 rounded-3xl bg-white/85 dark:bg-black/35 border border-rose-200/80 dark:border-white/10 shadow-xs">
            <LiveUserAvatar sizeClass="w-24 h-24 sm:w-28 sm:h-28" alt={currentDisplayName} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/35 text-xs font-bold text-[var(--tbgm-text)] hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
            >
              <Camera className="w-3.5 h-3.5 text-[var(--tbgm-primary)]" />
              <span>{uploadingAvatar ? 'Đang xử lý...' : 'Đổi ảnh AVT'}</span>
            </button>
            <button
              type="button"
              onClick={() => setUserAccountModalOpen(true)}
              className="min-h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/35 text-xs font-bold text-[var(--tbgm-text)] hover:border-purple-400 inline-flex items-center gap-1.5 cursor-pointer transition"
              title="Mở Con Dấu, Đổi Khung Avatar & Chuyển Tài Khoản Thiết Bị"
            >
              <Frame className="w-3.5 h-3.5 text-purple-500" />
              <span>Khung &amp; Con Dấu</span>
            </button>
          </div>
        </div>

        {/* Identity, Level Progress, Currency Counters & Inline Edit */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--tbgm-primary)] flex items-center gap-1.5">
                {isAdmin ? (
                  <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                ) : (
                  <UserCircle2 className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  Hồ Sơ Người Dùng · {isAdmin ? 'Chủ Tiệm Bánh' : 'Khách Tiệm Bánh'}
                  {activeFrame ? ` · Khung ${activeFrame.name}` : ''}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--tbgm-text)] truncate">
                  {currentDisplayName}
                </h2>
                {currentNickname && (
                  <span className="text-sm font-bold text-[var(--tbgm-muted)]">
                    @{currentNickname}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[var(--tbgm-muted)] leading-relaxed max-w-2xl">
                {currentBio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="min-h-11 px-4 rounded-xl border border-[var(--tbgm-border)] bg-white/90 dark:bg-black/35 text-xs sm:text-sm font-bold text-[var(--tbgm-text)] hover:border-rose-400 inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                {editing ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                <span>{editing ? 'Đóng' : 'Sửa hồ sơ'}</span>
              </button>
            </div>
          </div>

          {editing && (
            <form
              onSubmit={handleSaveProfile}
              className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white/95 dark:bg-black/40 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[var(--tbgm-text)]">Tên hiển thị</span>
                  <input
                    type="text"
                    maxLength={40}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)] focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[var(--tbgm-text)]">Biệt danh (@)</span>
                  <input
                    type="text"
                    maxLength={40}
                    value={draftNickname}
                    onChange={(e) => setDraftNickname(e.target.value)}
                    placeholder="Ví dụ: mochi_ngot"
                    className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)] focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[var(--tbgm-text)]">
                  Giới thiệu / Khẩu hiệu hồ sơ
                </span>
                <input
                  type="text"
                  maxLength={120}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  placeholder="Viết vài dòng giới thiệu về bạn..."
                  className="w-full h-11 px-3.5 rounded-xl border border-[var(--tbgm-border)] bg-white dark:bg-zinc-900 text-sm text-[var(--tbgm-text)] focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </label>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="min-h-11 px-4 rounded-xl border border-[var(--tbgm-border)] text-xs font-bold text-[var(--tbgm-muted)] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="min-h-11 px-5 rounded-xl bakery-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Lưu hồ sơ</span>
                </button>
              </div>
            </form>
          )}

          {/* Level & EXP Bar + Currencies */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
            <div className="xl:col-span-6 p-3.5 rounded-2xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="text-[var(--tbgm-text)]">
                  {expInfo.realm.emoji} Cấp Lv.{expInfo.currentLevel.toLocaleString('vi-VN')} ·{' '}
                  {expInfo.realm.name}
                </span>
                <span className="font-mono-num text-[var(--tbgm-muted)]">
                  {expInfo.isMaxLevel
                    ? 'Tối đa'
                    : `${expInfo.expInCurrentLevel.toLocaleString('vi-VN')} / ${expInfo.expNeededForNextLevel.toLocaleString('vi-VN')} EXP`}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-rose-100 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 transition-all duration-300"
                  style={{ width: `${expInfo.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="xl:col-span-6 grid grid-cols-3 gap-2">
              <div className="p-3 rounded-2xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center gap-2 min-w-0">
                <KonpeitoIcon size="sm" tier={entertainment.activeKonpeitoTier || 'F'} />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--tbgm-muted)] uppercase">Dream</div>
                  <div className="text-sm font-mono-num font-extrabold text-[var(--tbgm-text)] truncate">
                    {totalDream.toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center gap-2 min-w-0">
                <CandyIcon size="sm" tier={entertainment.activeCandyTier || 'F'} />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--tbgm-muted)] uppercase">Candy</div>
                  <div className="text-sm font-mono-num font-extrabold text-[var(--tbgm-text)] truncate">
                    {totalCandy.toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-white/85 dark:bg-black/30 border border-[var(--tbgm-border)] flex items-center gap-2 min-w-0">
                <StarIcon size="sm" tier={entertainment.activeStarTier || 'F'} />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-[var(--tbgm-muted)] uppercase">Star</div>
                  <div className="text-sm font-mono-num font-extrabold text-[var(--tbgm-text)] truncate">
                    {totalStar.toLocaleString('vi-VN')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
