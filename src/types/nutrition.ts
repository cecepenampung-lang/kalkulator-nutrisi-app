export interface IngredientRow {
  id: string;
  ingredientName: string;
  actualLevel: string;
  prLevel: string;
  analysis: string;
  selected?: boolean;
}

export interface ComputedIngredientRow extends IngredientRow {
  rowNumber: number;
  actualLevelNum: number;
  prLevelNum: number;
  analysisNum: number;
  actualContribution: number;
  prContribution: number;
  actualContributionPct: number;
  prContributionPct: number;
}

export interface NutritionSummary {
  totalActualLevel: number;
  totalPrLevel: number;
  totalActualContribution: number;
  totalPrContribution: number;
  totalActualContributionPct: number;
  totalPrContributionPct: number;
  difference: number;
  variancePct: number | null;
}

export interface MemoryRecipe {
  id: string;
  name: string;
  savedAt: string;
  rows: IngredientRow[];
  selectedIds?: string[];
  computedRows?: ComputedIngredientRow[];
  totalActualContribution: number;
  totalPrContribution: number;
}

export interface CalculationHistoryItem {
  id: string;
  timestamp: string;
  summary: NutritionSummary;
  rows: IngredientRow[];
  selectedIds?: string[];
}
