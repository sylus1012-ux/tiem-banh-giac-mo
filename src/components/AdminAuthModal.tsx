import React, { useEffect, useState } from 'react';
import { Cloud, Crown, Eye, EyeOff, KeyRound, Lock, Mail, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

export const AdminAuthModal: React.FC = () => {
  const {
    adminModalOpen,
    setAdminModalOpen,
    isAdmin,
    hasExpressBackend,
    adminStatus,
    refreshAdminStatus,
    claimAdminPasscode,
    loginAdminPasscode,
    characters,
    isCloudOwner,
    cloudSyncEmail,
    cloudSyncBusy,
    lastCloudSyncError,
    connectCloudSync,
    syncOwnerNow,
    isSyncingOwner,
  } = useBakery();

  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!adminModalOpen) return;
    let active = true;
    setError('');
    setCheckingStatus(true);
    void refreshAdminStatus().finally(() => {
      if (active) setCheckingStatus(false);
    });
    return () => {
      active = false;
    };
  }, [adminModalOpen, refreshAdminStatus]);

  if (!adminModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = passcode.trim();
    if (!trimmedEmail) {
      setError('Vui lòng nhập Email Chủ Tiệm đã được khóa cố định.');
      return;
    }
    if (adminStatus.needsFirstRunClaim) {
      if (trimmedPass.length < 4) {
        setError('Mật khẩu Chủ Tiệm cần tối thiểu 4 ký tự nhé!');
        return;
      }
      if (trimmedPass !== confirmPass.trim()) {
        setError('Mật khẩu xác nhận chưa khớp.');
        return;
      }
      setSubmitting(true);
      const res = await claimAdminPasscode(trimmedEmail, trimmedPass);
      setSubmitting(false);
      if (!res.ok) setError(res.message);
      else {
        setPasscode('');
        setConfirmPass('');
        setShowPass(false);
      }
      return;
    }

    setSubmitting(true);
    const res = await loginAdminPasscode(trimmedEmail, trimmedPass);
    setSubmitting(false);
    if (!res.ok) setError(res.message);
    else {
      setPasscode('');
      setShowPass(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bakery-card admin-auth-bg p-6 border-2 border-rose-200 dark:border-rose-800 shadow-2xl">
        <div className="flex items-start justify-between gap-2.5 p-3 rounded-2xl bg-white/72 dark:bg-white/72 border border-pink-200/90 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-pink-100/90 border border-pink-300/80 flex items-center justify-center text-[var(--tbgm-primary)] shrink-0">
              {isAdmin ? <Crown className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="min-w-0 [text-shadow:0_1px_0_#fff,0_0_8px_rgba(255,255,255,0.98)]">
              <h2 id="admin-modal-title" className="font-display font-extrabold text-lg text-[var(--tbgm-text)] leading-tight">
                {isAdmin
                  ? 'Quyền Chủ Tiệm Bánh'
                  : adminStatus.needsFirstRunClaim
                    ? 'Kích Hoạt Quyền Chủ Tiệm'
                    : 'Xác Thực Chủ Tiệm Bánh'}
              </h2>
              <p className="text-xs font-bold text-[var(--tbgm-text)]/90 mt-0.5 leading-snug">
                Khóa vĩnh viễn riêng cho tài khoản chủ sở hữu Tiệm Bánh Giấc Mơ.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminModalOpen(false)}
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center bg-white/85 hover:bg-rose-100 border border-pink-200 tbgm-permanent-black cursor-pointer shrink-0"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isAdmin ? (
          <div className="mt-4 space-y-4">
            <div className="p-4 rounded-2xl bg-white/72 dark:bg-white/72 border border-pink-300/90 shadow-sm text-sm tbgm-permanent-black [text-shadow:0_1px_0_#fff,0_0_8px_rgba(255,255,255,0.98),0_0_14px_rgba(255,255,255,0.95)]">
              <div className="font-extrabold flex items-center gap-2 text-base">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Đang khóa cố định toàn quyền Chủ Tiệm (Chủ Sở Hữu)
              </div>
              <p className="text-xs font-bold mt-2 leading-relaxed">
                Chỉ riêng bạn mới nhìn thấy và toàn quyền quản lý mục Nướng nhân vật mới, Kho Ảnh Nhân Vật, Kho Lưu Trữ Lệnh, Thể loại/Tag, Bộ sưu tập, Lò nướng Thế giới, Góc Giải Trí, Tiệc Trà &amp; Tiên Tri (Bánh Quy Tiên Tri, Tủ Pha Chế Trà Chiều, ghim/xóa Lưu Bút Giấc Mơ, Thẻ Tích Điểm Đổi Quà, Sổ Công Thức Bí Mật), Tiệm Quà May Mắn, Sổ Tay Linh Thú, Bảng màu &amp; Font chữ vô hạn, Studio màu nền, sao lưu JSON và thêm/xóa nhạc YouTube. Quyền quản lý đã được khóa cố định vĩnh viễn cho bạn, không chuyển về chế độ Khách.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/78 dark:bg-white/78 border border-purple-300/90 shadow-sm space-y-2.5 text-xs tbgm-permanent-black [text-shadow:0_1px_0_#fff]">
              <div className="font-extrabold flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Cloud className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>Đồng Bộ Đám Mây App ↔ Web (Firestore)</span>
                </span>
              </div>
              {isCloudOwner ? (
                <>
                  <p className="font-semibold leading-relaxed">
                    ✓ Đang đồng bộ thời gian thực qua <strong>{cloudSyncEmail}</strong>. Mọi chỉnh sửa cập nhật mới đều được đồng bộ trên cả Web và App!
                  </p>
                  <button
                    type="button"
                    disabled={isSyncingOwner}
                    onClick={() => void syncOwnerNow()}
                    className="w-full h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOwner ? 'animate-spin' : ''}`} />
                    <span>{isSyncingOwner ? 'Đang đồng bộ...' : 'Đồng Bộ Ngay'}</span>
                  </button>
                </>
              ) : (
                <>
                  <p className="font-semibold leading-relaxed">
                    App cài trên máy và Web chạy trên 2 máy chủ riêng — anh chạm 1 lần để kết nối Google Chủ Tiệm giúp toàn bộ nhân vật, phim Rạp Chiếu Phim, nhạc Máy Nghe Nhạc &amp; mọi chỉnh sửa cập nhật mới tự đồng bộ tức thì giữa App và Web nhé!
                  </p>
                  <button
                    type="button"
                    disabled={cloudSyncBusy}
                    onClick={() => void connectCloudSync()}
                    className="w-full h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm"
                  >
                    <Cloud className={`w-3.5 h-3.5 ${cloudSyncBusy ? 'animate-pulse' : ''}`} />
                    <span>
                      {cloudSyncBusy
                        ? 'Đang kết nối Google Cloud Sync...'
                        : '☁️ Kết Nối Cloud Sync App ↔ Web (Google)'}
                    </span>
                  </button>
                </>
              )}
              {lastCloudSyncError && (
                <div className="p-2.5 rounded-xl bg-red-50/95 border border-red-300 text-[11px] font-bold text-red-700 leading-snug">
                  {lastCloudSyncError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold bakery-btn-primary shadow-md cursor-pointer"
              >
                Tiếp tục quản lý
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="p-3.5 rounded-2xl bg-white/72 dark:bg-white/72 border border-pink-300/90 text-xs font-bold leading-relaxed tbgm-permanent-black [text-shadow:0_1px_0_#fff,0_0_8px_rgba(255,255,255,0.98)] space-y-1.5">
              <div>
                <strong>Khóa vĩnh viễn:</strong> Quyền Chủ Tiệm chỉ mở cho đúng tài khoản chủ sở hữu đã đăng ký. Người dùng truy cập web không thể tạo/chỉnh sửa nhân vật hay truy cập khu quản trị.
              </div>
              <div className="text-[11px] font-semibold text-purple-900">
                💾 <strong>Khôi phục dữ liệu sau khi xoá/cài lại app:</strong> Toàn bộ xu, cấp độ, linh thú, nhật ký &amp; cài đặt Chủ Tiệm vẫn được lưu an toàn trên máy chủ — chỉ cần đăng nhập lại đúng Email &amp; mật khẩu Chủ Tiệm là hệ thống tự khôi phục ngay!
              </div>
            </div>

            {!hasExpressBackend && (
              <div className="p-3.5 rounded-2xl bg-purple-50/90 border border-purple-300 space-y-2.5 text-xs tbgm-permanent-black [text-shadow:0_1px_0_#fff]">
                <div className="font-extrabold text-sm flex items-center gap-1.5 text-purple-900">
                  <Cloud className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>Đăng Nhập Google Chủ Tiệm (Bản Web Vercel)</span>
                </div>
                <p className="font-semibold leading-relaxed text-purple-950">
                  Trang đang chạy trên bản tĩnh Vercel (không có máy chủ mật khẩu Express). Anh bấm nút bên dưới đăng nhập đúng Google <strong>sylus1012@gmail.com</strong> để mở khóa toàn quyền Chủ Tiệm &amp; tự đồng bộ toàn bộ nhân vật, xu, linh thú từ Cloud nhé!
                </p>
                <button
                  type="button"
                  disabled={cloudSyncBusy}
                  onClick={() => void connectCloudSync()}
                  className="w-full h-9 px-4 rounded-full text-xs font-extrabold bakery-btn-primary inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm"
                >
                  <Cloud className={`w-3.5 h-3.5 ${cloudSyncBusy ? 'animate-pulse' : ''}`} />
                  <span>
                    {cloudSyncBusy
                      ? 'Đang đăng nhập Google Chủ Tiệm...'
                      : '☁️ Mở Khóa Chủ Tiệm Bằng Google (sylus1012@gmail.com)'}
                  </span>
                </button>
                {lastCloudSyncError && (
                  <div className="p-2 rounded-xl bg-red-50 border border-red-300 text-[11px] font-bold text-red-700 leading-snug">
                    {lastCloudSyncError}
                  </div>
                )}
              </div>
            )}

            {adminStatus.needsFirstRunClaim && (
              <div className="p-3 rounded-2xl bg-amber-50/78 border border-amber-300 text-xs font-bold tbgm-permanent-black [text-shadow:0_1px_0_#fff]">
                Xác nhận đúng Email Chủ Tiệm và đặt mật khẩu bí mật (hoặc cấu hình <code>ADMIN_PASSCODE</code> trong Settings → Secrets để cố định vĩnh viễn).
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1" htmlFor="admin-email-input">
                  Email Chủ Tiệm
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập email chủ sở hữu..."
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full h-10 pl-10 pr-3 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/45 backdrop-blur-xs text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1" htmlFor="admin-passcode-input">
                  {adminStatus.needsFirstRunClaim
                    ? 'Đặt mật khẩu Chủ Tiệm mới'
                    : 'Nhập mật khẩu Chủ Tiệm'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)]" />
                  <input
                    id="admin-passcode-input"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Nhập mật khẩu bí mật..."
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full h-10 pl-10 pr-10 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/45 backdrop-blur-xs text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="w-8 h-8 rounded-xl inline-flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-[var(--tbgm-muted)] hover:text-[var(--tbgm-text)] cursor-pointer"
                    aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {adminStatus.needsFirstRunClaim && (
                <div>
                  <label className="block text-xs font-bold mb-1" htmlFor="admin-confirm-input">
                    Xác nhận lại mật khẩu Chủ Tiệm
                  </label>
                  <input
                    id="admin-confirm-input"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Nhập lại mật khẩu..."
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full h-10 px-3.5 rounded-2xl border border-[var(--tbgm-border)] bg-white/85 dark:bg-black/45 backdrop-blur-xs text-sm focus:outline-none focus:border-[var(--tbgm-primary)]"
                  />
                </div>
              )}
            </div>

            {error && (
              <div className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50/90 dark:bg-red-950/60 px-3 py-2 rounded-xl">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border border-[var(--tbgm-border)] bg-white/70 dark:bg-black/35 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={submitting || checkingStatus}
                className="px-5 py-2 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary disabled:opacity-50 cursor-pointer"
              >
                {checkingStatus
                  ? 'Đang kiểm tra...'
                  : submitting
                    ? 'Đang xác thực...'
                    : adminStatus.needsFirstRunClaim
                      ? 'Kích hoạt Chủ Tiệm'
                      : 'Mở khóa Chủ Tiệm'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
