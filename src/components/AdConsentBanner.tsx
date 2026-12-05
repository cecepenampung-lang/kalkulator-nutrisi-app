import { Shield } from 'lucide-react';
import { AdConsentChoice } from '../types/admob';

interface AdConsentBannerProps {
  visible: boolean;
  onSelectConsent: (choice: Exclude<AdConsentChoice, 'unset'>) => void;
  onOpenPrivacyPolicy: () => void;
}

export function AdConsentBanner({
  visible,
  onSelectConsent,
  onOpenPrivacyPolicy,
}: AdConsentBannerProps) {
  if (!visible) return null;

  return (
    <section
      aria-label="Persetujuan Privasi dan Iklan"
      className="no-print mobile-panel rounded-2xl p-3 sm:p-4 bg-[#EFF6FF] space-y-2.5"
    >
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-[#0D67D1] text-white flex items-center justify-center shrink-0 mt-0.5">
          <Shield className="w-4 h-4" />
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="text-xs sm:text-sm font-bold text-[#0F294A]">
            Pengaturan Privasi &amp; Persetujuan Iklan
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
            Data formula pakan Anda tersimpan lokal di perangkat dan tidak
            dibagikan. Untuk versi Android gratis dengan Google AdMob, pilih
            preferensi iklan Anda:
          </p>
          <button
            type="button"
            onClick={onOpenPrivacyPolicy}
            className="text-[11px] font-bold text-[#0D67D1] underline underline-offset-2"
          >
            Baca Kebijakan Privasi
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onSelectConsent('non_personalized')}
          className="min-h-[40px] px-3 rounded-xl border border-[#93C5FD] bg-white hover:bg-blue-50 text-xs font-bold text-[#0F294A] transition"
        >
          Iklan Non-Personal
        </button>
        <button
          type="button"
          onClick={() => onSelectConsent('personalized')}
          className="glossy-blue-btn min-h-[40px] px-3 rounded-xl text-xs font-bold text-[#0D67D1] transition"
        >
          Setuju Personalisasi
        </button>
      </div>
    </section>
  );
}
