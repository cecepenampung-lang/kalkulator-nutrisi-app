import {
  ComputedIngredientRow,
  IngredientRow,
  NutritionSummary,
} from '../types/nutrition';

export const INITIAL_ROW_COUNT = 19;

let rowUidCounter = 0;

export function createRowId(): string {
  rowUidCounter += 1;
  return `ing_${Date.now()}_${rowUidCounter}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyRow(): IngredientRow {
  return {
    id: createRowId(),
    ingredientName: '',
    actualLevel: '0.00000',
    prLevel: '0.00000',
    analysis: '0.00000',
    selected: true,
  };
}

/**
 * Default 19 poultry feed ingredient slots with all numeric inputs initialized to 0.00000.
 */
export const DEFAULT_INGREDIENT_DATA: Omit<IngredientRow, 'id'>[] = [
  { ingredientName: 'MBM', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'RDDGS', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'FEATHER MEAL', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'AA-Lysine Sulfate 70%', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 1', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 4', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'SBM', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'COPRA MEAL', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'CANOLA MEAL', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Yellow Corn', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 2', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 5', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'CPO', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Corn DDG-40% Prot', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'CORN GLUTEN MEAL', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Concentrate', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 3', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 6', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
  { ingredientName: 'Other 7', actualLevel: '0.00000', prLevel: '0.00000', analysis: '0.00000' },
];

export function createDefaultRows(): IngredientRow[] {
  return DEFAULT_INGREDIENT_DATA.map((item) => ({
    id: createRowId(),
    ...item,
    selected: true,
  }));
}

export function createEmptyRows(count: number = INITIAL_ROW_COUNT): IngredientRow[] {
  return Array.from({ length: count }, () => createEmptyRow());
}

/**
 * Parses a user-entered numeric string without modifying the original input.
 * Supports both dot (.) and comma (,) decimal separators.
 * Returns 0 for empty or incomplete numeric strings so calculations never throw or show NaN.
 */
export function parseNumericInput(raw: string): number {
  if (!raw) return 0;
  const trimmed = raw.trim().replace(',', '.');
  if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
    return 0;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Formats a number to specified decimal places (default 4, max 4) while preventing "-0.0000".
 */
export function formatDecimals(value: number, decimals: number = 4): string {
  const safeDec = Math.min(4, Math.max(0, decimals));
  if (!Number.isFinite(value)) return (0).toFixed(safeDec);
  const threshold = Math.pow(10, -safeDec) / 2;
  const normalized = Math.abs(value) < threshold ? 0 : value;
  return normalized.toFixed(safeDec);
}

export function formatFourDecimals(value: number): string {
  return formatDecimals(value, 4);
}

/**
 * Formats difference with explicit + or - prefix (default 4 decimal places).
 */
export function formatSignedDecimals(value: number, decimals: number = 4): string {
  const safeDec = Math.min(4, Math.max(0, decimals));
  if (!Number.isFinite(value)) return (0).toFixed(safeDec);
  const threshold = Math.pow(10, -safeDec) / 2;
  const normalized = Math.abs(value) < threshold ? 0 : value;
  if (normalized > 0) return `+${normalized.toFixed(safeDec)}`;
  return normalized.toFixed(safeDec);
}

export function formatSignedFourDecimals(value: number): string {
  return formatSignedDecimals(value, 4);
}

export function computeNutritionData(rows: IngredientRow[]): {
  computedRows: ComputedIngredientRow[];
  summary: NutritionSummary;
} {
  let totalActualLevel = 0;
  let totalPrLevel = 0;
  let totalActualContribution = 0;
  let totalPrContribution = 0;

  const activeRows = rows.filter((row) => row.selected !== false);

  const intermediate = activeRows.map((row, index) => {
    const actualLevelNum = parseNumericInput(row.actualLevel);
    const prLevelNum = parseNumericInput(row.prLevel);
    const analysisNum = parseNumericInput(row.analysis);

    const actualContribution = (actualLevelNum * analysisNum) / 100;
    const prContribution = (prLevelNum * analysisNum) / 100;

    totalActualLevel += actualLevelNum;
    totalPrLevel += prLevelNum;
    totalActualContribution += actualContribution;
    totalPrContribution += prContribution;

    return {
      ...row,
      rowNumber: index + 1,
      actualLevelNum,
      prLevelNum,
      analysisNum,
      actualContribution,
      prContribution,
    };
  });

  let totalActualContributionPct = 0;
  let totalPrContributionPct = 0;

  const computedRows: ComputedIngredientRow[] = intermediate.map((row) => {
    const actualContributionPct =
      totalActualContribution === 0
        ? 0
        : (row.actualContribution / totalActualContribution) * 100;
    const prContributionPct =
      totalPrContribution === 0
        ? 0
        : (row.prContribution / totalPrContribution) * 100;

    totalActualContributionPct += actualContributionPct;
    totalPrContributionPct += prContributionPct;

    return {
      ...row,
      actualContributionPct,
      prContributionPct,
    };
  });

  const difference = totalActualContribution - totalPrContribution;
  const variancePct =
    totalPrContribution === 0 ? null : (difference / totalPrContribution) * 100;

  return {
    computedRows,
    summary: {
      totalActualLevel,
      totalPrLevel,
      totalActualContribution,
      totalPrContribution,
      totalActualContributionPct,
      totalPrContributionPct,
      difference,
      variancePct,
    },
  };
}
