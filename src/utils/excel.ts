import * as XLSX from 'xlsx';
import { ComputedIngredientRow, IngredientRow, NutritionSummary } from '../types/nutrition';
import { createRowId, INITIAL_ROW_COUNT, createEmptyRow } from './calculations';

/**
 * Exports current nutrition table & summary into a formatted .xlsx file with live Excel formulas.
 */
export function exportNutritionToExcel(
  computedRows: ComputedIngredientRow[],
  summary: NutritionSummary
): void {
  const wb = XLSX.utils.book_new();
  const wsData: (string | number | XLSX.CellObject)[][] = [];

  // Title & timestamp
  wsData.push(['NUTRITION CALCULATOR']);
  wsData.push([`Generated: ${new Date().toLocaleString()}`]);
  wsData.push([]);

  // Header row (Row 4 -> index 3)
  const headers = [
    'No',
    'Ingredient Name',
    'Actual Level (%)',
    'PR Level (%)',
    'Analysis (%)',
    'Actual Contribution',
    'PR Contribution',
    'Actual Contribution (%)',
    'PR Contribution (%)',
  ];
  wsData.push(headers);

  const firstDataExcelRow = 5;
  const lastDataExcelRow = firstDataExcelRow + computedRows.length - 1;
  const totalExcelRow = lastDataExcelRow + 1;

  // Data rows
  computedRows.forEach((row, idx) => {
    const r = firstDataExcelRow + idx;
    const hasActual = row.actualLevel.trim() !== '';
    const hasPr = row.prLevel.trim() !== '';
    const hasAnalysis = row.analysis.trim() !== '';

    wsData.push([
      row.rowNumber,
      row.ingredientName,
      hasActual ? { t: 'n', v: row.actualLevelNum, z: '0.0000' } : '',
      hasPr ? { t: 'n', v: row.prLevelNum, z: '0.0000' } : '',
      hasAnalysis ? { t: 'n', v: row.analysisNum, z: '0.0000' } : '',
      {
        t: 'n',
        v: row.actualContribution,
        f: `C${r}*E${r}/100`,
        z: '0.0000',
      },
      {
        t: 'n',
        v: row.prContribution,
        f: `D${r}*E${r}/100`,
        z: '0.0000',
      },
      {
        t: 'n',
        v: row.actualContributionPct,
        f: `IF($F$${totalExcelRow}=0,0,F${r}/$F$${totalExcelRow}*100)`,
        z: '0.0000',
      },
      {
        t: 'n',
        v: row.prContributionPct,
        f: `IF($G$${totalExcelRow}=0,0,G${r}/$G$${totalExcelRow}*100)`,
        z: '0.0000',
      },
    ]);
  });

  // Total row
  wsData.push([
    '',
    'TOTAL',
    {
      t: 'n',
      v: summary.totalActualLevel,
      f: `SUM(C${firstDataExcelRow}:C${lastDataExcelRow})`,
      z: '0.0000',
    },
    {
      t: 'n',
      v: summary.totalPrLevel,
      f: `SUM(D${firstDataExcelRow}:D${lastDataExcelRow})`,
      z: '0.0000',
    },
    '',
    {
      t: 'n',
      v: summary.totalActualContribution,
      f: `SUM(F${firstDataExcelRow}:F${lastDataExcelRow})`,
      z: '0.0000',
    },
    {
      t: 'n',
      v: summary.totalPrContribution,
      f: `SUM(G${firstDataExcelRow}:G${lastDataExcelRow})`,
      z: '0.0000',
    },
    {
      t: 'n',
      v: summary.totalActualContributionPct,
      f: `SUM(H${firstDataExcelRow}:H${lastDataExcelRow})`,
      z: '0.0000',
    },
    {
      t: 'n',
      v: summary.totalPrContributionPct,
      f: `SUM(I${firstDataExcelRow}:I${lastDataExcelRow})`,
      z: '0.0000',
    },
  ]);

  wsData.push([]);
  wsData.push(['SUMMARY COMPARISON']);
  wsData.push([
    'Total Actual Contribution',
    {
      t: 'n',
      v: summary.totalActualContribution,
      f: `F${totalExcelRow}`,
      z: '0.0000',
    },
  ]);
  wsData.push([
    'Total PR Contribution',
    {
      t: 'n',
      v: summary.totalPrContribution,
      f: `G${totalExcelRow}`,
      z: '0.0000',
    },
  ]);
  const summaryStartRow = totalExcelRow + 3;
  wsData.push([
    'Difference',
    {
      t: 'n',
      v: summary.difference,
      f: `B${summaryStartRow}-B${summaryStartRow + 1}`,
      z: '0.0000',
    },
  ]);
  wsData.push([
    'Variance (%)',
    summary.variancePct === null
      ? {
          t: 's',
          v: 'N/A',
          f: `IF(B${summaryStartRow + 1}=0,"N/A",(B${summaryStartRow + 2}/B${summaryStartRow + 1})*100)`,
        }
      : {
          t: 'n',
          v: summary.variancePct,
          f: `IF(B${summaryStartRow + 1}=0,"N/A",(B${summaryStartRow + 2}/B${summaryStartRow + 1})*100)`,
          z: '0.0000',
        },
  ]);

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Set column widths for clean readability
  ws['!cols'] = [
    { wch: 6 },
    { wch: 30 },
    { wch: 16 },
    { wch: 16 },
    { wch: 15 },
    { wch: 20 },
    { wch: 20 },
    { wch: 22 },
    { wch: 22 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Nutrition Calculator');

  const dateSlug = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Nutrition_Calculator_${dateSlug}.xlsx`);
}

function normalizeHeader(cell: unknown): string {
  return String(cell ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function cellToInputString(cell: unknown): string {
  if (cell === null || cell === undefined) return '';
  if (typeof cell === 'number') {
    if (!Number.isFinite(cell)) return '';
    return String(cell);
  }
  const str = String(cell).trim();
  return str;
}

/**
 * Imports ingredients from an uploaded Excel (.xlsx/.xls) or CSV file.
 * Preserves empty input values and never invents missing Analysis values.
 */
export async function importNutritionFromExcel(file: File): Promise<IngredientRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('The uploaded Excel file contains no worksheets.');
  }

  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(firstSheet, {
    header: 1,
    defval: '',
    raw: true,
  });

  if (!rows || rows.length === 0) {
    throw new Error('The uploaded worksheet is empty.');
  }

  // Locate header row across the first 25 rows
  let headerRowIndex = -1;
  let colMap = {
    name: -1,
    actualLevel: -1,
    prLevel: -1,
    analysis: -1,
  };

  const scanLimit = Math.min(rows.length, 25);
  for (let i = 0; i < scanLimit; i++) {
    const row = rows[i] || [];
    const normalized = row.map(normalizeHeader);

    const nameIdx = normalized.findIndex(
      (h) =>
        h.includes('ingredient') ||
        h.includes('bahan') ||
        h.includes('material') ||
        h.includes('nama')
    );
    const actualIdx = normalized.findIndex(
      (h) =>
        (h.includes('actual') || (h.includes('level') && !h.includes('pr'))) &&
        !h.includes('contribution') &&
        !h.includes('contrib')
    );
    const prIdx = normalized.findIndex(
      (h) =>
        (h.includes('pr') || h.includes('planned') || h.includes('plan')) &&
        !h.includes('contribution') &&
        !h.includes('contrib')
    );
    const analysisIdx = normalized.findIndex(
      (h) => h.includes('analysis') || h.includes('analisa') || h.includes('analisis')
    );

    if (nameIdx !== -1 || (actualIdx !== -1 && prIdx !== -1) || analysisIdx !== -1) {
      headerRowIndex = i;
      colMap = {
        name: nameIdx !== -1 ? nameIdx : 1,
        actualLevel: actualIdx !== -1 ? actualIdx : 2,
        prLevel: prIdx !== -1 ? prIdx : 3,
        analysis: analysisIdx !== -1 ? analysisIdx : 4,
      };
      break;
    }
  }

  // Fallback positional mapping if no explicit header matched
  if (headerRowIndex === -1) {
    // Check if row 0 looks like header or data
    const firstRow = rows[0] || [];
    const firstCellNum = Number(String(firstRow[0] ?? '').trim());
    const startIdx = Number.isFinite(firstCellNum) && String(firstRow[0] ?? '').trim() !== '' ? 0 : 1;
    headerRowIndex = startIdx - 1;
    colMap = {
      name: 1,
      actualLevel: 2,
      prLevel: 3,
      analysis: 4,
    };
  }

  const parsedRows: IngredientRow[] = [];

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const rawRow = rows[i] || [];
    const firstCellNorm = normalizeHeader(rawRow[0]);
    const nameCellNorm = normalizeHeader(rawRow[colMap.name]);

    // Stop when reaching a footer/summary section
    if (
      firstCellNorm === 'total' ||
      firstCellNorm === 'summary' ||
      firstCellNorm === 'summary comparison' ||
      firstCellNorm === 'ringkasan' ||
      nameCellNorm === 'total' ||
      nameCellNorm === 'jumlah'
    ) {
      break;
    }

    const ingredientName = cellToInputString(rawRow[colMap.name]);
    const actualLevel = cellToInputString(rawRow[colMap.actualLevel]);
    const prLevel = cellToInputString(rawRow[colMap.prLevel]);
    const analysis = cellToInputString(rawRow[colMap.analysis]);

    // Skip rows that are completely blank across all relevant columns AND have no row number
    const rowNoStr = cellToInputString(rawRow[0]);
    const isCompletelyEmpty =
      ingredientName === '' &&
      actualLevel === '' &&
      prLevel === '' &&
      analysis === '';

    if (isCompletelyEmpty && rowNoStr === '') {
      continue;
    }

    parsedRows.push({
      id: createRowId(),
      ingredientName,
      actualLevel,
      prLevel,
      analysis,
      selected: true,
    });
  }

  if (parsedRows.length === 0) {
    throw new Error(
      'No ingredient rows could be detected. Ensure the sheet has columns for Ingredient Name, Actual Level (%), PR Level (%), and Analysis (%).'
    );
  }

  // Ensure at least 30 rows so the standard 30-row structure is preserved
  while (parsedRows.length < INITIAL_ROW_COUNT) {
    parsedRows.push(createEmptyRow());
  }

  return parsedRows;
}
