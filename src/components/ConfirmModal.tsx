import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  requireTwoStep?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Xóa',
  cancelLabel = 'Giữ lại',
  requireTwoStep = false,
  onConfirm,
  onCancel,
}) => {
  const [step, setStep] = useState<1 | 2>(1);

  if (!open) return null;

  const handleClose = () => {
    setStep(1);
    onCancel();
  };

  const handleAction = () => {
    if (requireTwoStep && step === 1) {
      setStep(2);
      return;
    }
    setStep(1);
    onConfirm();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl bakery-card p-6 border-2 border-rose-200 dark:border-rose-800 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-lg">{title}</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-xl inline-flex items-center justify-center hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[var(--tbgm-muted)] leading-relaxed">
          {step === 2
            ? 'Xác nhận lần cuối nhé: Thao tác này sẽ không thể hoàn tác. Bạn thật sự muốn tiếp tục chứ?'
            : message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 rounded-full text-sm font-bold border border-[var(--tbgm-border)] hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleAction}
            className="px-5 py-2 rounded-full text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
          >
            {requireTwoStep && step === 1 ? `${confirmLabel} (Bước 1/2)` : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
