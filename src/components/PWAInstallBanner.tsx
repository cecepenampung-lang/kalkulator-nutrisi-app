import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallHeaderButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Install App"
        title="Install App"
        className="min-h-[40px] px-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] border border-[#86EFAC] text-white inline-flex items-center justify-center gap-1.5 text-xs font-bold shadow-xs transition active:scale-[0.98]"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSModal(true)}
          aria-label="Install di iPhone"
          title="Install di iPhone"
          className="min-h-[40px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white inline-flex items-center justify-center gap-1.5 text-xs font-bold transition active:scale-[0.98]"
        >
          <Smartphone className="w-4 h-4 text-[#FDE047] shrink-0" />
          <span className="hidden sm:inline">Install iPhone</span>
        </button>

        {showIOSModal && (
          <IOSInstallModal onClose={() => setShowIOSModal(false)} />
        )}
      </>
    );
  }

  return null;
}

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, isIOS, isIOSSafari, install } =
    usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled || dismissed) {
    return null;
  }

  if (isInstallable) {
    return (
      <div
        role="region"
        aria-label="Install Aplikasi"
        className="no-print mobile-panel rounded-2xl px-3.5 py-2.5 bg-white flex items-center justify-between gap-2.5"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="NC App Icon"
            className="w-10 h-10 rounded-xl shrink-0 border border-[#BFDBFE]"
          />
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-[#0F294A] truncate">
              Install NUTRITION CALCULATOR
            </div>
            <div className="text-[11px] text-slate-600 truncate">
              Buka cepat dari Home Screen &amp; dapat digunakan offline
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void install()}
            className="glossy-green-btn min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold text-white inline-flex items-center gap-1.5 transition active:scale-[0.98]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install App</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Tutup banner install"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (isIOS) {
    return (
      <>
        <div
          role="region"
          aria-label="Petunjuk Install iPhone"
          className="no-print mobile-panel rounded-2xl p-3 bg-[#EFF6FF] flex items-start justify-between gap-2.5"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <img
              src="/apple-touch-icon.png"
              alt="NC App Icon"
              className="w-10 h-10 rounded-xl shrink-0 border border-[#93C5FD]"
            />
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-extrabold text-[#0F294A]">
                Install Aplikasi di iPhone
              </div>
              <p className="text-[11px] text-[#0A4D9E] font-semibold leading-snug">
                {isIOSSafari
                  ? 'Safari → Share → Add to Home Screen → Add'
                  : 'Buka di Safari → Share → Add to Home Screen → Add'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSModal(true)}
                className="text-[11px] font-bold text-[#0D67D1] underline underline-offset-2"
              >
                Lihat langkah lengkap
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Tutup petunjuk install iPhone"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 shrink-0 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {showIOSModal && (
          <IOSInstallModal onClose={() => setShowIOSModal(false)} />
        )}
      </>
    );
  }

  return null;
}

function IOSInstallModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Petunjuk Install iPhone"
    >
      <div className="w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl border border-[#BFDBFE]">
        <div className="glossy-section-bar px-4 py-3 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#FDE047]" />
            <span className="text-sm font-bold">Install di iPhone (Safari)</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup petunjuk"
            className="p-1 rounded hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs sm:text-sm text-[#0F294A]">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FBFF] border border-[#BFDBFE]">
            <img
              src="/apple-touch-icon.png"
              alt="NUTRI CALC Icon"
              className="w-12 h-12 rounded-xl shrink-0"
            />
            <div>
              <div className="font-bold">NUTRITION CALCULATOR</div>
              <div className="text-xs text-slate-500">
                NUTRI CALC · Layar Penuh &amp; Offline
              </div>
            </div>
          </div>

          <ol className="space-y-2 text-xs text-slate-700">
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#0D67D1] text-white font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <span>
                Pastikan halaman dibuka menggunakan browser <strong>Safari</strong>.
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#0D67D1] text-white font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <span className="inline-flex items-center gap-1 flex-wrap">
                Ketuk tombol <strong>Share</strong>{' '}
                <Share className="w-3.5 h-3.5 text-[#0D67D1] inline" /> pada bar bawah Safari.
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#0D67D1] text-white font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <span className="inline-flex items-center gap-1 flex-wrap">
                Pilih <strong>Add to Home Screen</strong>{' '}
                <PlusSquare className="w-3.5 h-3.5 text-[#0D67D1] inline" /> lalu ketuk{' '}
                <strong>Add</strong>.
              </span>
            </li>
          </ol>

          <button
            type="button"
            onClick={onClose}
            className="w-full glossy-blue-btn h-11 rounded-xl text-sm font-bold text-[#0D67D1]"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}

export function PWAInstallSettingsRow() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <>
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#0F294A]">
            Install ke Home Screen (PWA)
          </div>
          <div className="text-xs text-slate-500">
            {isInstallable
              ? 'Tambahkan aplikasi ke layar utama untuk akses cepat & mode offline'
              : 'Safari → Share → Add to Home Screen → Add'}
          </div>
        </div>

        {isInstallable ? (
          <button
            type="button"
            onClick={() => void install()}
            className="glossy-green-btn h-11 px-4 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Install App</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSModal(true)}
            className="glossy-blue-btn h-11 px-4 rounded-xl text-sm font-bold text-[#0D67D1] inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Smartphone className="w-4 h-4" />
            <span>Petunjuk Install iPhone</span>
          </button>
        )}
      </div>

      {showIOSModal && (
        <IOSInstallModal onClose={() => setShowIOSModal(false)} />
      )}
    </>
  );
}

