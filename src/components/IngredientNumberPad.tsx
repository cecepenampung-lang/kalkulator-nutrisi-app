import { ArrowUpRight } from 'lucide-react';
import { ComputedIngredientRow, IngredientRow } from '../types/nutrition';
import { formatFourDecimals } from '../utils/calculations';

interface IngredientNumberPadProps {
  rows: ComputedIngredientRow[];
  selectedNumber: number | null;
  onSelectNumber: (num: number) => void;
  onUpdateCell: (
    id: string,
    field: keyof Omit<IngredientRow, 'id'>,
    value: string
  ) => void;
  onOpenInMatrix: (rowId: string) => void;
  onRestoreUpToNumber: (num: number) => void;
}

const BUTTON_NUMBERS = Array.from({ length: 30 }, (_, i) => i + 1);

export function IngredientNumberPad({
  rows,
  selectedNumber,
  onSelectNumber,
  onUpdateCell,
  onOpenInMatrix,
  onRestoreUpToNumber,
}: IngredientNumberPadProps) {
  const activeNumber = selectedNumber ?? 1;
  const selectedRow = rows[activeNumber - 1] ?? null;

  return (
    <section
      aria-label="Ingredient Number Selector 1 to 30"
      className="fluent-card rounded-xl p-4 sm:p-5 flex flex-col justify-between h-full gap-4"
    >
      {/* Top Header & 5x6 Grid */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0F294A]">
              Ingredient Selector (1–30)
            </h2>
            <p className="text-xs text-slate-500">
              Select an ingredient number to view or edit its formulation data
            </p>
          </div>

          <span className="text-xs font-mono tabular-nums font-semibold text-[#0067C0]">
            Row No. {activeNumber}
          </span>
        </div>

        {/* 5 Columns x 6 Rows Fluent Button Grid */}
        <div
          role="group"
          aria-label="Ingredient numbers 1 through 30"
          className="grid grid-cols-5 gap-2"
        >
          {BUTTON_NUMBERS.map((num) => {
            const isSelected = activeNumber === num;
            const row = rows[num - 1];
            const hasData =
              Boolean(row) &&
              (row.ingredientName.trim() !== '' ||
                row.actualLevel.trim() !== '' ||
                row.prLevel.trim() !== '' ||
                row.analysis.trim() !== '');

            return (
              <button
                key={num}
                type="button"
                onClick={() => onSelectNumber(num)}
                aria-pressed={isSelected}
                aria-label={`Ingredient ${num}`}
                className={`fluent-key h-11 rounded-md border text-sm font-mono tabular-nums font-semibold flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0] ${
                  isSelected
                    ? 'bg-[#0067C0] hover:bg-[#005A9E] active:bg-[#004C87] border-[#005A9E] text-white'
                    : hasData
                      ? 'bg-[#EFF4FA] hover:bg-[#E1EBF7] active:bg-[#D3E2F4] border-slate-300 text-[#0F294A]'
                      : 'bg-white hover:bg-[#F3F6FA] active:bg-[#E8EEF5] border-slate-200/90 text-[#0F294A]'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Ingredient Live Editor */}
      <div className="pt-3 border-t border-slate-200/80">
        {selectedRow ? (
          <div className="bg-[#F8FAFC] border border-slate-200/90 rounded-lg p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-[#0F294A] text-white font-mono tabular-nums text-xs font-semibold">
                  {selectedRow.rowNumber}
                </span>
                <span className="text-xs font-semibold text-[#0F294A]">
                  Ingredient #{selectedRow.rowNumber} Data
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenInMatrix(selectedRow.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#0067C0] bg-white border border-slate-200 rounded hover:bg-[#EFF4FA] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open in Matrix</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Ingredient Name
                </label>
                <input
                  type="text"
                  value={selectedRow.ingredientName}
                  onChange={(e) =>
                    onUpdateCell(
                      selectedRow.id,
                      'ingredientName',
                      e.target.value
                    )
                  }
                  placeholder={`Ingredient ${selectedRow.rowNumber}`}
                  className="w-full h-9 px-2.5 text-sm text-[#0F294A] placeholder:text-slate-400 bg-white border border-slate-200 rounded focus:outline-none focus:border-[#0067C0] focus:ring-1 focus:ring-[#0067C0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Actual (%)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={selectedRow.actualLevel}
                  onChange={(e) =>
                    onUpdateCell(selectedRow.id, 'actualLevel', e.target.value)
                  }
                  placeholder="0.0000"
                  className="w-full h-9 px-2 text-sm font-mono tabular-nums text-right text-[#0F294A] placeholder:text-slate-300 bg-white border border-slate-200 rounded focus:outline-none focus:border-[#0067C0] focus:ring-1 focus:ring-[#0067C0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  PR (%)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={selectedRow.prLevel}
                  onChange={(e) =>
                    onUpdateCell(selectedRow.id, 'prLevel', e.target.value)
                  }
                  placeholder="0.0000"
                  className="w-full h-9 px-2 text-sm font-mono tabular-nums text-right text-[#0F294A] placeholder:text-slate-300 bg-white border border-slate-200 rounded focus:outline-none focus:border-[#0067C0] focus:ring-1 focus:ring-[#0067C0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Analysis (%)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={selectedRow.analysis}
                  onChange={(e) =>
                    onUpdateCell(selectedRow.id, 'analysis', e.target.value)
                  }
                  placeholder="0.0000"
                  className="w-full h-9 px-2 text-sm font-mono tabular-nums text-right text-[#0F294A] placeholder:text-slate-300 bg-white border border-slate-200 rounded focus:outline-none focus:border-[#0067C0] focus:ring-1 focus:ring-[#0067C0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
              <div className="bg-white border border-slate-200/80 rounded px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">Actual Contrib.</div>
                <div className="font-mono tabular-nums font-semibold text-[#0F294A]">
                  {formatFourDecimals(selectedRow.actualContribution)}
                </div>
              </div>
              <div className="bg-white border border-slate-200/80 rounded px-2.5 py-1.5">
                <div className="text-[10px] text-[#0F766E]">PR Contrib.</div>
                <div className="font-mono tabular-nums font-semibold text-[#0F766E]">
                  {formatFourDecimals(selectedRow.prContribution)}
                </div>
              </div>
              <div className="bg-white border border-slate-200/80 rounded px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">Actual (%)</div>
                <div className="font-mono tabular-nums font-semibold text-[#0F294A]">
                  {formatFourDecimals(selectedRow.actualContributionPct)}%
                </div>
              </div>
              <div className="bg-white border border-slate-200/80 rounded px-2.5 py-1.5">
                <div className="text-[10px] text-[#0F766E]">PR (%)</div>
                <div className="font-mono tabular-nums font-semibold text-[#0F766E]">
                  {formatFourDecimals(selectedRow.prContributionPct)}%
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm text-slate-600">
              Row #{activeNumber} is currently not in the matrix.
            </span>
            <button
              type="button"
              onClick={() => onRestoreUpToNumber(activeNumber)}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#0067C0] hover:bg-[#005A9E] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Add Rows up to #{activeNumber}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
