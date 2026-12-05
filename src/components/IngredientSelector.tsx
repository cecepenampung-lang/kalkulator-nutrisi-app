import { Check, CheckCheck, ChevronDown, ChevronUp, ListChecks, Square } from 'lucide-react';
import { IngredientRow } from '../types/nutrition';

interface IngredientSelectorProps {
  rows: IngredientRow[];
  isOpen: boolean;
  onToggleOpen: () => void;
  onToggleIngredient: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export function IngredientSelector({
  rows,
  isOpen,
  onToggleOpen,
  onToggleIngredient,
  onSelectAll,
  onClearAll,
}: IngredientSelectorProps) {
  const selectedCount = rows.filter((row) => row.selected !== false).length;
  const totalCount = rows.length;
  const allSelected = totalCount > 0 && selectedCount === totalCount;
  const noneSelected = selectedCount === 0;

  return (
    <section
      aria-label="Pilih Bahan Baku"
      className="no-print mobile-panel rounded-2xl overflow-hidden"
    >
      <button
        type="button"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        className="w-full glossy-section-bar px-3.5 sm:px-4 py-2.5 text-white flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <ListChecks className="w-4 h-4 text-[#FDE047] shrink-0" />
          <span className="text-sm font-bold tracking-tight truncate">
            Pilih Bahan Baku
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded-md bg-white/15 border border-white/25 text-[11px] sm:text-xs font-mono tabular-nums font-semibold text-white">
            {selectedCount} dari {totalCount} bahan baku
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0" />
          )}
        </div>
      </button>

      {isOpen && (
        <div className="p-2.5 sm:p-4 bg-[#F8FBFF] space-y-2.5">
          {/* Compact Bulk Actions */}
          <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2">
            <div className="col-span-2 sm:col-span-1 grid grid-cols-2 sm:flex gap-2">
              <button
                type="button"
                onClick={onSelectAll}
                disabled={allSelected}
                className="glossy-blue-btn min-h-[36px] px-3 rounded-lg text-xs font-bold text-[#0D67D1] inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Pilih Semua</span>
              </button>

              <button
                type="button"
                onClick={onClearAll}
                disabled={noneSelected}
                className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0F294A] inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>Hapus Semua</span>
              </button>
            </div>

            <span className="hidden sm:inline text-xs font-medium text-slate-600">
              Centang bahan baku yang digunakan dalam recipe
            </span>
          </div>

          {/* Compact 2-Column Mobile / Multi-Column Desktop Checklist */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 sm:gap-2">
            {rows.map((row, index) => {
              const isChecked = row.selected !== false;
              const labelText = row.ingredientName || `Bahan ${index + 1}`;
              return (
                <label
                  key={row.id}
                  className={`min-h-[40px] px-2 py-1.5 rounded-lg border flex items-center gap-2 cursor-pointer select-none transition-colors ${
                    isChecked
                      ? 'bg-white border-[#0D67D1] text-[#0F294A] shadow-2xs'
                      : 'bg-slate-50/90 border-slate-200 text-slate-500 hover:border-[#93C5FD]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleIngredient(row.id)}
                    aria-label={`Pilih ${labelText}`}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      isChecked
                        ? 'bg-[#0D67D1] border-[#0A4D9E] text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold leading-tight break-words min-w-0">
                    {labelText}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
