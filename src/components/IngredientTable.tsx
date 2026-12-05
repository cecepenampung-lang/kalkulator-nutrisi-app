import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  ComputedIngredientRow,
  IngredientRow,
  NutritionSummary,
} from '../types/nutrition';
import { formatDecimals } from '../utils/calculations';

interface IngredientTableProps {
  rows: ComputedIngredientRow[];
  summary: NutritionSummary;
  decimals?: number;
  selectedRowId: string | null;
  onSelectRow: (id: string) => void;
  onUpdateCell: (
    id: string,
    field: keyof Omit<IngredientRow, 'id'>,
    value: string
  ) => void;
  onDeleteRow: (id: string) => void;
}

type EditableField = keyof Omit<IngredientRow, 'id'>;

export function IngredientTable({
  rows,
  summary,
  decimals = 4,
  selectedRowId,
  onSelectRow,
  onUpdateCell,
  onDeleteRow,
}: IngredientTableProps) {
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIndex: number,
    colField: EditableField
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextInput = document.querySelector<HTMLInputElement>(
        `[data-cell="${rowIndex + 1}-${colField}"]`
      );
      if (nextInput) {
        nextInput.focus();
        nextInput.select();
      }
    }
  };

  return (
    <section
      aria-label="Hasil Perhitungan Recipe Desktop Table"
      className="hidden lg:block print:block mobile-panel rounded-2xl overflow-hidden print-table-wrapper"
    >
      <div className="glossy-section-bar px-4 py-2.5 flex items-center justify-between text-white no-print">
        <h2 className="text-sm font-bold tracking-tight">
          Hasil Perhitungan Recipe (Actual vs PR)
        </h2>
        <span className="text-xs font-mono tabular-nums text-blue-100">
          No. 1–{rows.length}
        </span>
      </div>

      <div className="overflow-x-auto print:overflow-visible">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-[#0A4D9E] text-white border-b-2 border-[#60A5FA]">
            <tr>
              <th
                scope="col"
                className="py-3 px-2.5 text-center font-semibold text-xs w-12 border-r border-white/15"
              >
                No
              </th>
              <th
                scope="col"
                className="py-3 px-3 font-semibold text-xs min-w-[190px] border-r border-white/15"
              >
                Ingredient Name
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-semibold text-xs w-28 border-r border-white/15"
              >
                Level (%)
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-bold text-xs w-28 bg-[#FDE047] text-[#422006] border-r border-[#CA8A04]/30"
              >
                PR Level (%)
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-semibold text-xs w-28 border-r border-white/15"
              >
                Analysis (%)
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-semibold text-xs w-32 border-r border-white/15"
              >
                Contribution
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-bold text-xs w-32 bg-[#FDE047] text-[#422006] border-r border-[#CA8A04]/30"
              >
                PR Contribution
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-semibold text-xs w-32 border-r border-white/15"
              >
                Contribution %
              </th>
              <th
                scope="col"
                className="py-3 px-3 text-right font-bold text-xs w-32 bg-[#FDE047] text-[#422006]"
              >
                PR Contribution %
              </th>
              <th
                scope="col"
                className="py-3 px-2 text-center font-semibold text-xs w-12 no-print border-l border-white/15"
              >
                <span className="sr-only">Delete</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="py-10 px-4 text-center text-slate-500 text-sm"
                >
                  Belum ada data bahan baku.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => {
                const isSelected = selectedRowId === row.id;
                return (
                  <tr
                    key={row.id}
                    data-row-id={row.id}
                    onClick={() => onSelectRow(row.id)}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70'
                        : index % 2 === 1
                          ? 'bg-slate-50/50 hover:bg-blue-50/40'
                          : 'bg-white hover:bg-blue-50/40'
                    }`}
                  >
                    <td className="py-2 px-2.5 text-center font-mono tabular-nums text-xs font-semibold text-[#0F294A] bg-slate-50/80 border-r border-slate-200/80 select-none">
                      {row.rowNumber}
                    </td>
                    <td className="p-0 border-r border-slate-200/80">
                      <input
                        type="text"
                        value={row.ingredientName}
                        data-cell={`${index}-ingredientName`}
                        onFocus={() => onSelectRow(row.id)}
                        onChange={(e) =>
                          onUpdateCell(row.id, 'ingredientName', e.target.value)
                        }
                        onKeyDown={(e) =>
                          handleKeyDown(e, index, 'ingredientName')
                        }
                        placeholder={`Ingredient ${row.rowNumber}`}
                        aria-label={`Row ${row.rowNumber} Ingredient Name`}
                        className="w-full h-10 px-3 text-sm font-medium text-[#0F294A] placeholder:text-slate-300 bg-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0D67D1] transition-colors print-input"
                      />
                    </td>
                    <td className="p-0 border-r border-slate-200/80">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={row.actualLevel}
                        data-cell={`${index}-actualLevel`}
                        onFocus={() => onSelectRow(row.id)}
                        onChange={(e) =>
                          onUpdateCell(row.id, 'actualLevel', e.target.value)
                        }
                        onKeyDown={(e) =>
                          handleKeyDown(e, index, 'actualLevel')
                        }
                        placeholder="0.0000"
                        aria-label={`Row ${row.rowNumber} Level (%)`}
                        className="w-full h-10 px-3 text-sm font-mono tabular-nums text-right text-[#0F294A] placeholder:text-slate-300 bg-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0D67D1] transition-colors print-input"
                      />
                    </td>
                    <td className="p-0 bg-[#FEFCE8] border-r border-[#FDE047]/70">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={row.prLevel}
                        data-cell={`${index}-prLevel`}
                        onFocus={() => onSelectRow(row.id)}
                        onChange={(e) =>
                          onUpdateCell(row.id, 'prLevel', e.target.value)
                        }
                        onKeyDown={(e) => handleKeyDown(e, index, 'prLevel')}
                        placeholder="0.0000"
                        aria-label={`Row ${row.rowNumber} PR Level (%)`}
                        className="w-full h-10 px-3 text-sm font-mono tabular-nums text-right text-[#422006] placeholder:text-amber-400 bg-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#CA8A04] transition-colors print-input"
                      />
                    </td>
                    <td className="p-0 border-r border-slate-200/80">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={row.analysis}
                        data-cell={`${index}-analysis`}
                        onFocus={() => onSelectRow(row.id)}
                        onChange={(e) =>
                          onUpdateCell(row.id, 'analysis', e.target.value)
                        }
                        onKeyDown={(e) => handleKeyDown(e, index, 'analysis')}
                        placeholder="0.0000"
                        aria-label={`Row ${row.rowNumber} Analysis (%)`}
                        className="w-full h-10 px-3 text-sm font-mono tabular-nums text-right text-[#0F294A] placeholder:text-slate-300 bg-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#0D67D1] transition-colors print-input"
                      />
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-sm font-semibold text-[#0F294A] border-r border-slate-200/60">
                      {formatDecimals(row.actualContribution, decimals)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-sm font-semibold text-[#422006] bg-[#FEFCE8] border-r border-[#FDE047]/70">
                      {formatDecimals(row.prContribution, decimals)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-sm text-[#0F294A] border-r border-slate-200/60">
                      {formatDecimals(row.actualContributionPct, decimals)}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-sm font-semibold text-[#422006] bg-[#FEFCE8]">
                      {formatDecimals(row.prContributionPct, decimals)}%
                    </td>
                    <td className="py-1.5 px-1.5 text-center border-l border-slate-200/80 no-print">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRow(row.id);
                        }}
                        title="Hapus Bahan"
                        aria-label={`Delete Row ${row.rowNumber}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          <tfoot className="bg-[#EFF6FF] border-t-2 border-[#0A4D9E] font-bold text-[#0F294A]">
            <tr>
              <td className="py-3 px-2.5 text-center text-xs border-r border-slate-200">
                &Sigma;
              </td>
              <td className="py-3 px-3 text-xs uppercase tracking-wider border-r border-slate-200">
                Total ({rows.length} Bahan)
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm border-r border-slate-200">
                {formatDecimals(summary.totalActualLevel, decimals)}
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm text-[#422006] bg-[#FEF08A] border-r border-[#EAB308]">
                {formatDecimals(summary.totalPrLevel, decimals)}
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-400 border-r border-slate-200">
                —
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm border-r border-slate-200">
                {formatDecimals(summary.totalActualContribution, decimals)}
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm text-[#422006] bg-[#FEF08A] border-r border-[#EAB308]">
                {formatDecimals(summary.totalPrContribution, decimals)}
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm border-r border-slate-200">
                {formatDecimals(summary.totalActualContributionPct, decimals)}%
              </td>
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm text-[#422006] bg-[#FEF08A]">
                {formatDecimals(summary.totalPrContributionPct, decimals)}%
              </td>
              <td className="py-3 px-2 border-l border-slate-200 no-print" />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
