import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { NutritionSummary } from '../types/nutrition';
import { formatDecimals, formatSignedDecimals } from '../utils/calculations';

interface SummaryComparisonProps {
  summary: NutritionSummary;
  decimals?: number;
  hasPendingChanges?: boolean;
}

export function SummaryComparison({
  summary,
  decimals = 2,
  hasPendingChanges = false,
}: SummaryComparisonProps) {
  const varianceDisplay =
    summary.variancePct === null
      ? 'N/A'
      : `${formatSignedDecimals(summary.variancePct, decimals)}%`;

  const diffIsPositive = summary.difference > 0.00005;
  const diffIsNegative = summary.difference < -0.00005;

  const statusConfig = diffIsPositive
    ? {
        label: 'Lebih Tinggi',
        cardClass: 'bg-[#DCFCE7] border-[#86EFAC]',
        textClass: 'text-[#14532D]',
        badgeBg: 'bg-[#16A34A] text-white',
        Icon: ArrowUp,
      }
    : diffIsNegative
      ? {
          label: 'Lebih Rendah',
          cardClass: 'bg-[#FEE2E2] border-[#FCA5A5]',
          textClass: 'text-[#7F1D1D]',
          badgeBg: 'bg-[#DC2626] text-white',
          Icon: ArrowDown,
        }
      : {
          label: 'Seimbang',
          cardClass: 'bg-slate-100 border-slate-300',
          textClass: 'text-slate-700',
          badgeBg: 'bg-slate-500 text-white',
          Icon: Minus,
        };

  const StatusIcon = statusConfig.Icon;

  return (
    <section
      aria-label="Ringkasan Recipe"
      className="mobile-panel rounded-2xl overflow-hidden"
    >
      <div className="glossy-section-bar px-4 py-2.5 flex items-center justify-between gap-2 text-white">
        <h2 className="text-sm font-bold tracking-tight">Ringkasan Recipe</h2>
        <span className="text-[11px] font-mono tabular-nums text-blue-100">
          {hasPendingChanges
            ? 'Tekan HITUNG (=) untuk memperbarui'
            : `Actual ${formatDecimals(summary.totalActualLevel, 2)}% · PR ${formatDecimals(summary.totalPrLevel, 2)}%`}
        </span>
      </div>

      <div className="p-3 sm:p-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Total Actual Contribution */}
        <div className="rounded-xl bg-[#E0F2FE] border border-[#93C5FD] p-3 text-center flex flex-col justify-between">
          <div className="text-[11px] sm:text-xs font-semibold text-[#0F294A]">
            Total Actual Contribution
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#0F294A] break-all">
            {formatDecimals(summary.totalActualContribution, decimals)}
          </div>
          <div className="mt-1 text-[10px] font-mono tabular-nums text-[#1E40AF]">
            Level: {formatDecimals(summary.totalActualLevel, decimals)}%
          </div>
        </div>

        {/* Total PR Contribution (Yellow highlight) */}
        <div className="rounded-xl bg-[#FEF08A] border border-[#EAB308] p-3 text-center flex flex-col justify-between">
          <div className="text-[11px] sm:text-xs font-semibold text-[#713F12]">
            Total PR Contribution
          </div>
          <div className="mt-1.5 text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#422006] break-all">
            {formatDecimals(summary.totalPrContribution, decimals)}
          </div>
          <div className="mt-1 text-[10px] font-mono tabular-nums text-[#854D0E]">
            PR Level: {formatDecimals(summary.totalPrLevel, decimals)}%
          </div>
        </div>

        {/* Difference */}
        <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3 text-center flex flex-col justify-between">
          <div className="text-[11px] sm:text-xs font-semibold text-[#0F294A]">
            Difference (Actual - PR)
          </div>
          <div
            className={`mt-1.5 text-xl sm:text-2xl font-bold font-mono tabular-nums break-all ${
              diffIsPositive
                ? 'text-[#15803D]'
                : diffIsNegative
                  ? 'text-[#B91C1C]'
                  : 'text-[#0F294A]'
            }`}
          >
            {formatSignedDecimals(summary.difference, decimals)}
          </div>
          <div className="mt-1 text-[10px] text-slate-600">
            Actual minus PR
          </div>
        </div>

        {/* Actual vs PR Status */}
        <div
          className={`rounded-xl border p-3 text-center flex flex-col justify-between ${statusConfig.cardClass}`}
        >
          <div className={`text-[11px] sm:text-xs font-semibold ${statusConfig.textClass}`}>
            Actual vs PR
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-1.5">
            <span
              className={`w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 ${statusConfig.badgeBg}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
            </span>
            <span className={`text-sm sm:text-base font-bold ${statusConfig.textClass}`}>
              {summary.variancePct === null ? 'N/A' : statusConfig.label}
            </span>
          </div>
          <div
            className={`mt-1 text-xs font-mono tabular-nums font-semibold ${statusConfig.textClass}`}
          >
            {varianceDisplay}
          </div>
        </div>
      </div>
    </section>
  );
}
