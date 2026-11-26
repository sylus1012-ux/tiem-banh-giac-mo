import React, { useEffect, useState } from 'react';
import { Crown, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, X } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

export const AdminAuthModal: React.FC = () => {
  const {
    adminModalOpen,
    setAdminModalOpen,
    isAdmin,
    adminStatus,
    refreshAdminStatus,
    claimAdminPasscode,
    loginAdminPasscode,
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
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-black/45 backdrop-blur-xs flex items-center justify-center text-[var(--tbgm-primary)]">
              {isAdmin ? <Crown className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h2 id="admin-modal-title" className="font-display font-bold text-lg">
                {isAdmin
                  ? 'Quyền Chủ Tiệm Bánh'
                  : adminStatus.needsFirstRunClaim
                    ? 'Kích Hoạt Quyền Chủ Tiệm'
                    : 'Xác Thực Chủ Tiệm Bánh'}
              </h2>
              <p className="text-xs text-[var(--tbgm-text)]/80">
                Khóa vĩnh viễn riêng cho tài khoản chủ sở hữu Tiệm Bánh Giấc Mơ.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminModalOpen(false)}
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center bg-white/60 dark:bg-black/35 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
            aria-label="Đóng hộp thoại"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isAdmin ? (
          <div className="mt-5 space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50/95 border border-emerald-300 text-sm tbgm-permanent-black">
              <div className="font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Đang khóa cố định toàn quyền Chủ Tiệm (Chủ Sở Hữu)
              </div>
              <p className="text-xs font-medium mt-1.5 leading-relaxed">
                Chỉ riêng bạn mới nhìn thấy và sử dụng mục Nướng nhân vật mới, quản lý thể loại/tag, bộ sưu tập, thế giới, sao lưu JSON, Studio màu nền và thêm nhạc YouTube. Quyền quản lý đã được khóa cố định sau khi đăng nhập và sẽ luôn ghi nhớ cho bạn, không chuyển về chế độ Khách.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdminModalOpen(false)}
                className="px-5 py-2 rounded-full text-xs sm:text-sm font-bold bakery-btn-primary cursor-pointer"
              >
                Tiếp tục quản lý
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="p-3.5 rounded-2xl bg-white/90 border border-[var(--tbgm-border)] text-xs leading-relaxed tbgm-permanent-black">
              <strong>Khóa vĩnh viễn:</strong> Quyền Chủ Tiệm chỉ mở cho đúng tài khoản chủ sở hữu đã đăng ký. Người dùng truy cập web không thể tạo/chỉnh sửa nhân vật hay truy cập khu quản trị.
            </div>

            {adminStatus.needsFirstRunClaim && (
              <div className="p-3 rounded-2xl bg-amber-50/95 border border-amber-300 text-xs tbgm-permanent-black">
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
