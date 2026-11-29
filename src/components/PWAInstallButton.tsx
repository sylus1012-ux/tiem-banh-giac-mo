import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-rose-300/80 dark:border-rose-700/70 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold shadow-xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
        title="Cài đặt Tiệm Bánh Giấc Mơ về màn hình chính như ứng dụng riêng"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isInstallable ? 'Cài App Về Máy' : 'Hướng Dẫn Cài App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bakery-card p-5 sm:p-6 border border-[var(--tbgm-border)] shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/60 border border-rose-300/70 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5 text-[var(--tbgm-primary)]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base">
                    Cài Đặt Thành App Riêng (PWA)
                  </h3>
                  <p className="text-xs text-[var(--tbgm-muted)]">
                    Mở toàn màn hình mượt hơn &amp; lưu sẵn giao diện
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950/50 cursor-pointer shrink-0"
                aria-label="Đóng hướng dẫn cài app"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && (
              <div className="p-3 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300/80 text-xs leading-relaxed">
                <strong>Lưu ý quan trọng:</strong> Anh đang xem trong khung preview nên trình duyệt chưa hiện nút cài app trực tiếp. Hãy mở link web riêng (tab trình duyệt mới) rồi bấm cài đặt nhé!
              </div>
            )}

            <div className="space-y-2.5 text-xs leading-relaxed">
              {isIOS ? (
                <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] space-y-1">
                  <div className="font-bold text-[var(--tbgm-primary)]">
                    Trên iPhone / iPad (Safari):
                  </div>
                  <p>1. Mở link web bằng trình duyệt <strong>Safari</strong>.</p>
                  <p>2. Bấm nút <strong>Chia sẻ (Share)</strong> hình ô vuông mũi tên lên ở thanh dưới.</p>
                  <p>3. Chọn <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong> rồi bấm <strong>Thêm</strong>.</p>
                </div>
              ) : (
                <>
                  <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] space-y-1">
                    <div className="font-bold text-[var(--tbgm-primary)]">
                      Trên điện thoại Android (Chrome / Samsung Internet):
                    </div>
                    <p>1. Mở link web trực tiếp trên Chrome hoặc Samsung Internet.</p>
                    <p>2. Bấm dấu <strong>3 chấm / Menu</strong> → chọn <strong>Cài đặt ứng dụng</strong> hoặc <strong>Thêm vào Màn hình chờ</strong>.</p>
                  </div>

                  <div className="p-3 rounded-2xl bg-white/75 dark:bg-black/25 border border-[var(--tbgm-border)] space-y-1">
                    <div className="font-bold text-[var(--tbgm-primary)]">
                      Trên máy tính Windows / Mac (Chrome / Edge):
                    </div>
                    <p>1. Mở link web trực tiếp trên Chrome hoặc Edge.</p>
                    <p>2. Bấm biểu tượng <strong>Cài đặt (Install)</strong> ngay góc phải thanh địa chỉ, hoặc vào menu <strong>3 chấm → Lưu &amp; chia sẻ → Cài đặt trang này dưới dạng ứng dụng</strong>.</p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full h-10 rounded-xl bakery-btn-primary text-xs font-bold cursor-pointer"
            >
              Đã hiểu rồi ạ
            </button>
          </div>
        </div>
      )}
    </>
  );
};
