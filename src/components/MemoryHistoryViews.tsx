import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  BookmarkPlus,
  Calculator,
  Download,
  FileArchive,
  Gift,
  History,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { resolveAdMobConfig } from '../config/admob';
import { AdConsentChoice, AdConsentState } from '../types/admob';
import {
  CalculationHistoryItem,
  MemoryRecipe,
} from '../types/nutrition';
import { formatDecimals, formatSignedDecimals } from '../utils/calculations';
import { PWAInstallSettingsRow } from './PWAInstallBanner';

interface MemoryViewProps {
  memories: MemoryRecipe[];
  decimals: number;
  onSaveCurrent: (name: string) => void;
  onLoadMemory: (memory: MemoryRecipe) => void;
  onDeleteMemory: (id: string) => void;
}

export function MemoryView({
  memories,
  decimals,
  onSaveCurrent,
  onLoadMemory,
  onDeleteMemory,
}: MemoryViewProps) {
  const [recipeName, setRecipeName] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCurrent(recipeName.trim());
    setRecipeName('');
  };

  return (
    <section className="space-y-4">
      <div className="mobile-panel rounded-2xl overflow-hidden">
        <div className="glossy-section-bar px-4 py-3 text-white flex items-center justify-between">
          <h2 className="text-sm font-bold">Simpan Recipe ke Memory</h2>
          <span className="text-xs font-mono text-blue-100">
            {memories.length} Tersimpan
          </span>
        </div>

        <form onSubmit={handleSave} className="p-4 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={recipeName}
            onChange={(e) => setRecipeName(e.target.value)}
            placeholder="Nama recipe (mis. Broiler Starter Actual)"
            className="flex-1 h-11 px-3 text-sm bg-[#F8FBFF] border border-slate-300 rounded-xl focus:outline-none focus:border-[#0D67D1] focus:ring-1 focus:ring-[#0D67D1]"
          />
          <button
            type="submit"
            className="glossy-green-btn h-11 px-5 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>Simpan Recipe</span>
          </button>
        </form>
      </div>

      <div className="mobile-panel rounded-2xl overflow-hidden">
        <div className="glossy-section-bar px-4 py-2.5 text-white">
          <h3 className="text-sm font-bold">Daftar Recipe di Memory</h3>
        </div>

        <div className="p-3 space-y-2.5 bg-[#F8FBFF]">
          {memories.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-sm text-slate-500">
              Belum ada recipe yang disimpan di Memory.
            </div>
          ) : (
            memories.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#BFDBFE] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-[#0F294A]">
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {item.savedAt} ·{' '}
                    {item.selectedIds
                      ? item.selectedIds.length
                      : item.rows.filter((r) => r.selected !== false).length}{' '}
                    bahan dipilih
                  </div>
                  <div className="mt-1.5 flex items-center gap-3 text-xs font-mono tabular-nums">
                    <span className="text-[#0F294A] font-semibold">
                      Actual: {formatDecimals(item.totalActualContribution, decimals)}
                    </span>
                    <span className="bg-[#FEF08A] text-[#422006] px-1.5 py-0.5 rounded font-semibold">
                      PR: {formatDecimals(item.totalPrContribution, decimals)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadMemory(item)}
                    className="glossy-blue-btn px-4 h-10 rounded-lg text-xs font-bold text-[#0D67D1] hover:brightness-95 transition"
                  >
                    Muat Recipe
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="w-10 h-10 rounded-lg border border-red-200 bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}

interface HistoryViewProps {
  history: CalculationHistoryItem[];
  decimals: number;
  onRestoreHistory: (item: CalculationHistoryItem) => void;
  onClearHistory: () => void;
}

export function HistoryView({
  history,
  decimals,
  onRestoreHistory,
  onClearHistory,
}: HistoryViewProps) {
  return (
    <section className="mobile-panel rounded-2xl overflow-hidden">
      <div className="glossy-section-bar px-4 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4" />
          <h2 className="text-sm font-bold">Riwayat Perhitungan (History)</h2>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="px-2.5 py-1 rounded-md bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition"
          >
            Hapus Semua
          </button>
        )}
      </div>

      <div className="p-3 space-y-2.5 bg-[#F8FBFF]">
        {history.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-sm text-slate-500">
            Belum ada riwayat perhitungan. Tekan tombol{' '}
            <span className="font-bold text-[#15803D]">Hitung (=)</span> untuk
            mencatat hasil perhitungan.
          </div>
        ) : (
          history.map((item) => {
            const varianceStr =
              item.summary.variancePct === null
                ? 'N/A'
                : `${formatSignedDecimals(item.summary.variancePct, decimals)}%`;
            const activeCount = item.selectedIds
              ? item.selectedIds.length
              : item.rows.filter((r) => r.selected !== false).length;
            return (
              <div
                key={item.id}
                className="bg-white border border-[#BFDBFE] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    {item.timestamp} · {activeCount} bahan dipilih
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
                    <span className="px-2 py-0.5 rounded bg-[#E0F2FE] text-[#0F294A] font-bold">
                      Actual: {formatDecimals(item.summary.totalActualContribution, decimals)}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FEF08A] text-[#422006] font-bold">
                      PR: {formatDecimals(item.summary.totalPrContribution, decimals)}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                      Diff: {formatSignedDecimals(item.summary.difference, decimals)} ({varianceStr})
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRestoreHistory(item)}
                  className="glossy-blue-btn px-4 h-10 rounded-lg text-xs font-bold text-[#0D67D1] shrink-0"
                >
                  Buka Data Ini
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

interface SettingsViewProps {
  decimals: number;
  onChangeDecimals: (dec: number) => void;
  onAddIngredient: () => void;
  onImportExcel: () => void;
  onExportExcel: () => void;
  onPrintReport: () => void;
  onResetDefault: () => void;
  onOpenCalculator: () => void;
  adConsent: AdConsentState;
  onChangeAdConsent: (choice: Exclude<AdConsentChoice, 'unset'>) => void;
  onOpenPrivacyPolicy: () => void;
  onWatchRewardedAd: () => void;
  sessionAdFreeByReward: boolean;
}

export function SettingsView({
  decimals,
  onChangeDecimals,
  onAddIngredient,
  onImportExcel,
  onExportExcel,
  onPrintReport,
  onResetDefault,
  onOpenCalculator,
  adConsent,
  onChangeAdConsent,
  onOpenPrivacyPolicy,
  onWatchRewardedAd,
  sessionAdFreeByReward,
}: SettingsViewProps) {
  const admobConfig = resolveAdMobConfig();
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [zipBlobUrl, setZipBlobUrl] = useState<string | null>(null);
  const [zipAvailable, setZipAvailable] = useState(false);
  const [zipStatus, setZipStatus] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return;
    let active = true;
    let objectUrl: string | null = null;

    (async () => {
      try {
        const res = await fetch('/kalkulator-github.zip', {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const buf = await res.arrayBuffer();
        if (!active || buf.byteLength < 4) return;
        const header = new Uint8Array(buf, 0, 4);
        // Check ZIP magic signature: 'PK\x03\x04'
        if (header[0] !== 0x50 || header[1] !== 0x4b) return;

        const blob = new Blob([buf], { type: 'application/zip' });
        objectUrl = URL.createObjectURL(blob);
        setZipBlobUrl(objectUrl);
        setZipFile(
          new File([blob], 'kalkulator-github.zip', {
            type: 'application/zip',
          })
        );
        setZipAvailable(true);
      } catch {
        // Ignore if unavailable
      }
    })();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const handleDownloadSourceZip = async () => {
    try {
      if (
        zipFile &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [zipFile] })
      ) {
        await navigator.share({
          files: [zipFile],
          title: 'kalkulator-github.zip',
        });
        setZipStatus('Pilih "Simpan ke File" (Save to Files) di iPhone.');
        return;
      }

      const url = zipBlobUrl || '/kalkulator-github.zip';
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kalkulator-github.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setZipStatus('Unduhan kalkulator-github.zip dimulai.');
    } catch {
      const url = zipBlobUrl || '/kalkulator-github.zip';
      const a = document.createElement('a');
      a.href = url;
      a.download = 'kalkulator-github.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <section className="space-y-4">
      <div className="mobile-panel rounded-2xl overflow-hidden">
        <div className="glossy-section-bar px-4 py-3 text-white">
          <h2 className="text-sm font-bold">Pengaturan &amp; Manajemen Data</h2>
        </div>

        <div className="p-4 space-y-4">
          {/* Decimal Precision */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="text-sm font-bold text-[#0F294A]">
                Format Angka Desimal
              </div>
              <div className="text-xs text-slate-500">
                Maksimal 4 angka di belakang koma
              </div>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg">
              {[2, 4].map((dec) => (
                <button
                  key={dec}
                  type="button"
                  onClick={() => onChangeDecimals(dec)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-mono font-bold transition ${
                    decimals === dec
                      ? 'bg-[#0D67D1] text-white'
                      : 'text-[#0F294A] hover:bg-white'
                  }`}
                >
                  {dec} Desimal
                </button>
              ))}
            </div>
          </div>

          {/* Data Management Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onAddIngredient}
              className="glossy-blue-btn h-12 px-4 rounded-xl text-sm font-bold text-[#0F294A] inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 text-[#0D67D1]" />
              <span>Tambah Bahan Baku</span>
            </button>

            <button
              type="button"
              onClick={onOpenCalculator}
              className="glossy-blue-btn h-12 px-4 rounded-xl text-sm font-bold text-[#0F294A] inline-flex items-center justify-center gap-2"
            >
              <Calculator className="w-4 h-4 text-[#0D67D1]" />
              <span>Buka Kalkulator Standar</span>
            </button>

            <button
              type="button"
              onClick={onImportExcel}
              className="glossy-blue-btn h-12 px-4 rounded-xl text-sm font-bold text-[#0F294A] inline-flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#0D67D1]" />
              <span>Import File Excel</span>
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              className="glossy-green-btn h-12 px-4 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Export ke Excel</span>
            </button>

            <button
              type="button"
              onClick={onPrintReport}
              className="glossy-blue-btn h-12 px-4 rounded-xl text-sm font-bold text-[#0F294A] inline-flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4 text-[#0D67D1]" />
              <span>Print Report</span>
            </button>

            <button
              type="button"
              onClick={onResetDefault}
              className="h-12 px-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-sm font-bold text-red-700 inline-flex items-center justify-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset ke Data Awal</span>
            </button>
          </div>

          <PWAInstallSettingsRow />
        </div>
      </div>

      {/* Privacy, Ad Consent & Android AdMob Configuration Card */}
      <div className="mobile-panel rounded-2xl overflow-hidden">
        <div className="glossy-section-bar px-4 py-3 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#86EFAC]" />
            <h2 className="text-sm font-bold">Privasi &amp; Pengaturan Iklan</h2>
          </div>
          <span className="text-[11px] font-mono text-blue-100">
            {admobConfig.activeEnv === 'production'
              ? 'AdMob: Production'
              : 'AdMob: Development (Test)'}
          </span>
        </div>

        <div className="p-4 space-y-4">
          {/* Consent Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="text-sm font-bold text-[#0F294A]">
                Persetujuan Iklan (Google AdMob Android)
              </div>
              <div className="text-xs text-slate-500">
                Data formula pakan Anda tetap lokal di perangkat dan tidak
                digunakan untuk iklan.
              </div>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => onChangeAdConsent('non_personalized')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                  adConsent.choice === 'non_personalized'
                    ? 'bg-[#0D67D1] text-white'
                    : 'text-[#0F294A] hover:bg-white'
                }`}
              >
                Non-Personal
              </button>
              <button
                type="button"
                onClick={() => onChangeAdConsent('personalized')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                  adConsent.choice === 'personalized'
                    ? 'bg-[#0D67D1] text-white'
                    : 'text-[#0F294A] hover:bg-white'
                }`}
              >
                Personalisasi
              </button>
            </div>
          </div>

          {/* Optional Voluntary Rewarded Ad */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="text-sm font-bold text-[#0F294A]">
                Dukungan Sukarela (Rewarded Ad Opsional)
              </div>
              <div className="text-xs text-slate-500">
                {sessionAdFreeByReward
                  ? 'Terima kasih! Banner iklan dinonaktifkan untuk sesi ini.'
                  : 'Opsional pada build Android Google Play untuk menyembunyikan banner selama sesi ini. Semua fitur kalkulator tetap terbuka 100%.'}
              </div>
            </div>

            <button
              type="button"
              onClick={onWatchRewardedAd}
              disabled={sessionAdFreeByReward}
              className="glossy-blue-btn h-11 px-4 rounded-xl text-xs sm:text-sm font-bold text-[#0D67D1] inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
            >
              <Gift className="w-4 h-4" />
              <span>
                {sessionAdFreeByReward
                  ? 'Banner Nonaktif (Sesi Ini)'
                  : 'Tonton Iklan Sukarela'}
              </span>
            </button>
          </div>

          {/* Privacy Policy + Ad Unit Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-500 space-y-0.5">
              <div>
                Status ID Iklan:{' '}
                <strong className="text-[#0F294A]">
                  {admobConfig.isTestMode
                    ? 'Test Ad Unit ID (Aman untuk Pengujian)'
                    : 'Production Ad Unit ID'}
                </strong>
              </div>
              {admobConfig.isTestMode && (
                <div>
                  Iklan produksi tetap nonaktif hingga AdMob App ID, Ad Unit
                  ID, dan verifikasi privasi selesai.
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="glossy-blue-btn h-10 px-4 rounded-xl text-xs font-bold text-[#0F294A] inline-flex items-center justify-center gap-1.5 shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-[#0D67D1]" />
              <span>Buka Privacy Policy</span>
            </button>
          </div>
        </div>
      </div>

      {zipAvailable && (
        <div className="mobile-panel rounded-2xl overflow-hidden">
          <div className="glossy-section-bar px-4 py-3 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileArchive className="w-4 h-4 text-[#86EFAC]" />
              <h2 className="text-sm font-bold">
                Ekspor Source Code GitHub (ZIP)
              </h2>
            </div>
            <span className="text-[11px] font-mono text-blue-100">
              kalkulator-github.zip
            </span>
          </div>

          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-600 space-y-1">
              <div className="font-bold text-[#0F294A]">
                Arsip lengkap untuk repository andi160386/nutrition-calculator
              </div>
              <div>
                Berisi src/, android/, capacitor.config.ts, AdMob, GitHub
                Actions, dan dokumentasi (tanpa node_modules atau secret).
              </div>
              {zipStatus && (
                <div className="text-[#15803D] font-semibold">{zipStatus}</div>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownloadSourceZip}
              className="glossy-green-btn h-11 px-4 rounded-xl text-xs sm:text-sm font-bold text-white inline-flex items-center justify-center gap-2 shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Unduh kalkulator-github.zip</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
