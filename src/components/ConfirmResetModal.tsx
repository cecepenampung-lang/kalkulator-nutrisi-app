import { useEffect } from 'react';

interface ConfirmResetModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmResetModal({
  isOpen,
  onCancel,
  onConfirm,
}: ConfirmResetModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs px-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="w-full max-w-sm bg-white border border-[#93C5FD] rounded-2xl p-5 shadow-xl">
        <h2
          id="reset-modal-title"
          className="text-base font-bold text-[#0F294A]"
        >
          Reset ke Data Awal?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Tindakan ini akan mengembalikan seluruh nilai Level (%), PR Level (%),
          dan Analysis (%) menjadi <span className="font-mono font-semibold">0.00000</span>{' '}
          tanpa menghapus data Memory dan History.
        </p>
        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2.5 text-sm font-bold text-white bg-[#0D67D1] hover:bg-[#0950AB] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Reset Data
          </button>
        </div>
      </div>
    </div>
  );
}
