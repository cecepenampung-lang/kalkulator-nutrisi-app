import { ShieldCheck, X } from 'lucide-react';
import { PRIVACY_POLICY_VERSION } from '../config/admob';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({
  isOpen,
  onClose,
}: PrivacyPolicyModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-xs p-0 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Kebijakan Privasi NUTRITION CALCULATOR"
    >
      <div className="w-full sm:max-w-lg max-h-[88vh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl border border-[#BFDBFE]">
        <div className="glossy-section-bar px-4 py-3 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#86EFAC]" />
            <h2 className="text-sm font-bold">
              Kebijakan Privasi (Privacy Policy)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kebijakan Privasi"
            className="p-1 rounded hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <div className="text-[11px] font-mono text-slate-500">
            Versi Kebijakan: {PRIVACY_POLICY_VERSION}
          </div>

          <section className="space-y-1">
            <h3 className="font-bold text-[#0F294A]">
              1. Kerahasiaan Data Formula &amp; Nutrisi
            </h3>
            <p>
              Seluruh data bahan baku, nilai Level (%), PR Level (%), Analysis
              (%), daftar pilihan bahan, Memory recipe, dan History perhitungan
              disimpan <strong>secara lokal di perangkat Anda</strong>. Data
              formulasi pakan tidak pernah dikirim ke server iklan maupun pihak
              ketiga untuk penargetan iklan.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-[#0F294A]">
              2. Layanan Iklan Google AdMob (Versi Android)
            </h3>
            <p>
              Pada aplikasi Android gratis di Google Play, NUTRITION CALCULATOR
              menggunakan Google Mobile Ads SDK (AdMob) untuk menampilkan iklan
              yang mendukung pemeliharaan aplikasi:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Iklan Non-Personal:</strong> Tidak menggunakan profil
                minat pribadi untuk menayangkan iklan.
              </li>
              <li>
                <strong>Iklan Terpersonalisasi:</strong> Hanya aktif apabila Anda
                memberikan persetujuan secara eksplisit.
              </li>
              <li>
                Google dapat memproses pengenal perangkat terbatas (Advertising
                ID) dan diagnostik teknis sesuai pilihan persetujuan Anda serta
                Kebijakan Privasi Google.
              </li>
            </ul>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-[#0F294A]">
              3. Kontrol Persetujuan &amp; Akses Fitur
            </h3>
            <p>
              Anda dapat mengubah pilihan persetujuan iklan kapan saja melalui
              menu <strong>Settings → Privasi &amp; Iklan</strong>. Seluruh
              fitur kalkulator nutrisi, tabel, Memory, History, dan ekspor Excel
              tetap berfungsi penuh 100% gratis tanpa terkunci iklan maupun saat
              perangkat offline.
            </p>
          </section>
        </div>

        <div className="p-3.5 border-t border-slate-200 bg-[#F8FBFF] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full glossy-blue-btn h-11 rounded-xl text-sm font-bold text-[#0D67D1]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
