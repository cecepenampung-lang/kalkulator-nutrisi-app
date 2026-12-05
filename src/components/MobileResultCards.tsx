import { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { ComputedIngredientRow, IngredientRow } from '../types/nutrition';
import { formatDecimals } from '../utils/calculations';

interface MobileResultCardsProps {
  rows: ComputedIngredientRow[];
  decimals: number;
  onUpdateCell: (
    id: string,
    field: keyof Omit<IngredientRow, 'id'>,
    value: string
  ) => void;
  onDeleteRow: (id: string) => void;
}

export function MobileResultCards({
  rows,
  decimals,
  onUpdateCell,
  onDeleteRow,
}: MobileResultCardsProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Prioritize active/non-zero rows first or preserve order; allow viewing all
  const visibleRows = showAllRows ? rows : rows.slice(0, 10);

  return (
    <section
      aria-label="Hasil Perhitungan Recipe Mobile"
      className="lg:hidden no-print mobile-panel rounded-2xl overflow-hidden"
    >
      <div className="glossy-section-bar px-4 py-2.5 flex items-center justify-between text-white">
        <h2 className="text-sm font-bold tracking-tight">
          Hasil Perhitungan Recipe
        </h2>
        <span className="text-xs font-mono tabular-nums text-blue-100">
          {rows.length} Bahan
        </span>
      </div>

      <div className="p-3 space-y-2.5 bg-[#F8FBFF]">
        {rows.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 bg-white rounded-xl border border-slate-200">
            Belum ada data bahan baku.
          </div>
        ) : (
          visibleRows.map((row) => {
            const isExpanded = Boolean(expandedIds[row.id]);
            return (
              <div
                key={row.id}
                className="bg-white border border-[#BFDBFE] rounded-xl overflow-hidden shadow-xs"
              >
                {/* Compact Header (Always Visible) */}
                <button
                  type="button"
                  onClick={() => toggleExpand(row.id)}
                  aria-expanded={isExpanded}
                  className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-blue-50/40 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0D67D1] text-white font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0">
                      {row.rowNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0F294A] truncate">
                        {row.ingredientName || `Ingredient ${row.rowNumber}`}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500">
                        Level {formatDecimals(row.actualLevelNum, 2)}% · Analisa{' '}
                        {formatDecimals(row.analysisNum, 2)}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-mono tabular-nums font-bold text-[#0F294A]">
                        Act: {formatDecimals(row.actualContribution, decimals)}
                      </div>
                      <div className="text-xs font-mono tabular-nums font-bold text-[#854D0E] bg-[#FEF08A] px-1.5 py-0.5 rounded mt-0.5">
                        PR: {formatDecimals(row.prContribution, decimals)}
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </div>
                </button>

                {/* Expandable Full Calculation Fields */}
                {isExpanded && (
                  <div className="px-3 pb-3 pt-2 border-t border-slate-100 bg-[#F8FBFF] space-y-2.5">
                    {/* Editable Inputs */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Ingredient Name
                        </label>
                        <input
                          type="text"
                          value={row.ingredientName}
                          onChange={(e) =>
                            onUpdateCell(row.id, 'ingredientName', e.target.value)
                          }
                          className="w-full h-10 px-2.5 text-sm font-medium text-[#0F294A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D67D1] focus:ring-1 focus:ring-[#0D67D1]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#0F294A] mb-1">
                          Level (%)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={row.actualLevel}
                          onChange={(e) =>
                            onUpdateCell(row.id, 'actualLevel', e.target.value)
                          }
                          className="w-full h-10 px-2.5 text-sm font-mono tabular-nums text-right text-[#0F294A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D67D1] focus:ring-1 focus:ring-[#0D67D1]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#854D0E] mb-1">
                          PR Level (%)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={row.prLevel}
                          onChange={(e) =>
                            onUpdateCell(row.id, 'prLevel', e.target.value)
                          }
                          className="w-full h-10 px-2.5 text-sm font-mono tabular-nums text-right text-[#422006] bg-[#FEF9C3] border border-[#FACC15] rounded-lg focus:outline-none focus:border-[#CA8A04] focus:ring-1 focus:ring-[#CA8A04]"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Analysis (%)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          value={row.analysis}
                          onChange={(e) =>
                            onUpdateCell(row.id, 'analysis', e.target.value)
                          }
                          className="w-full h-10 px-2.5 text-sm font-mono tabular-nums text-right text-[#0F294A] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D67D1] focus:ring-1 focus:ring-[#0D67D1]"
                        />
                      </div>
                    </div>

                    {/* All Calculated Outputs */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white border border-slate-200 rounded-lg p-2">
                        <div className="text-[10px] text-slate-500">
                          Contribution
                        </div>
                        <div className="font-mono tabular-nums font-bold text-[#0F294A]">
                          {formatDecimals(row.actualContribution, decimals)}
                        </div>
                      </div>
                      <div className="bg-[#FEF9C3] border border-[#FACC15] rounded-lg p-2">
                        <div className="text-[10px] text-[#854D0E]">
                          PR Contribution
                        </div>
                        <div className="font-mono tabular-nums font-bold text-[#422006]">
                          {formatDecimals(row.prContribution, decimals)}
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-lg p-2">
                        <div className="text-[10px] text-slate-500">
                          Contribution %
                        </div>
                        <div className="font-mono tabular-nums font-bold text-[#0F294A]">
                          {formatDecimals(row.actualContributionPct, decimals)}%
                        </div>
                      </div>
                      <div className="bg-[#FEF9C3] border border-[#FACC15] rounded-lg p-2">
                        <div className="text-[10px] text-[#854D0E]">
                          PR Contribution %
                        </div>
                        <div className="font-mono tabular-nums font-bold text-[#422006]">
                          {formatDecimals(row.prContributionPct, decimals)}%
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => onDeleteRow(row.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Bahan</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}

        {rows.length > 10 && (
          <button
            type="button"
            onClick={() => setShowAllRows((prev) => !prev)}
            className="w-full py-2.5 text-xs font-semibold text-[#0D67D1] bg-white border border-[#93C5FD] rounded-xl hover:bg-blue-50 transition-colors"
          >
            {showAllRows
              ? 'Tampilkan ringkas (10 bahan) ↑'
              : `Lihat seluruh hasil recipe (${rows.length} bahan) ↓`}
          </button>
        )}
      </div>
    </section>
  );
}
