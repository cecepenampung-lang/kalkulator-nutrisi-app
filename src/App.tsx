import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Calculator,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  Eraser,
  History,
  Home,
  Leaf,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdBannerSlot } from './components/AdBannerSlot';
import { AdConsentBanner } from './components/AdConsentBanner';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { IngredientSelector } from './components/IngredientSelector';
import { IngredientTable } from './components/IngredientTable';
import {
  HistoryView,
  MemoryView,
  SettingsView,
} from './components/MemoryHistoryViews';
import { MobileResultCards } from './components/MobileResultCards';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import {
  PWAInstallBanner,
  PWAInstallHeaderButton,
} from './components/PWAInstallBanner';
import { SummaryComparison } from './components/SummaryComparison';
import { WindowsCalculator } from './components/WindowsCalculator';
import { PRIVACY_POLICY_VERSION } from './config/admob';
import { admobService } from './services/admobService';
import { AdConsentChoice, AdConsentState } from './types/admob';
import {
  CalculationHistoryItem,
  IngredientRow,
  MemoryRecipe,
} from './types/nutrition';
import {
  computeNutritionData,
  createDefaultRows,
  createEmptyRow,
  formatDecimals,
  parseNumericInput,
} from './utils/calculations';
import {
  exportNutritionToExcel,
  importNutritionFromExcel,
} from './utils/excel';

const ROWS_STORAGE_KEY = 'nutrition_calculator_rows_v3';
const CALC_STORAGE_KEY = 'nutrition_calculator_calc_v3';
const MEMORY_STORAGE_KEY = 'nutrition_calculator_memory_v1';
const HISTORY_STORAGE_KEY = 'nutrition_calculator_history_v1';
const DECIMALS_STORAGE_KEY = 'nutrition_calculator_decimals_v2';
const AD_CONSENT_STORAGE_KEY = 'nutrition_calculator_ad_consent_v1';

type NavTab = 'home' | 'memory' | 'history' | 'settings';

function loadInitialRows(): IngredientRow[] {
  try {
    const saved = localStorage.getItem(ROWS_STORAGE_KEY);
    if (!saved) return createDefaultRows();
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item) => ({
        id: typeof item?.id === 'string' ? item.id : createEmptyRow().id,
        ingredientName:
          typeof item?.ingredientName === 'string' ? item.ingredientName : '',
        actualLevel:
          typeof item?.actualLevel === 'string' ? item.actualLevel : '0.00000',
        prLevel: typeof item?.prLevel === 'string' ? item.prLevel : '0.00000',
        analysis:
          typeof item?.analysis === 'string' ? item.analysis : '0.00000',
        selected: typeof item?.selected === 'boolean' ? item.selected : true,
      }));
    }
  } catch {
    // Ignore storage read errors and fall back to default 0.00000 rows
  }
  return createDefaultRows();
}

function loadInitialCalcRows(fallbackRows: IngredientRow[]): IngredientRow[] {
  try {
    const saved = localStorage.getItem(CALC_STORAGE_KEY);
    if (!saved) return fallbackRows.map((r) => ({ ...r }));
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item) => ({
        id: typeof item?.id === 'string' ? item.id : createEmptyRow().id,
        ingredientName:
          typeof item?.ingredientName === 'string' ? item.ingredientName : '',
        actualLevel:
          typeof item?.actualLevel === 'string' ? item.actualLevel : '0.00000',
        prLevel: typeof item?.prLevel === 'string' ? item.prLevel : '0.00000',
        analysis:
          typeof item?.analysis === 'string' ? item.analysis : '0.00000',
        selected: typeof item?.selected === 'boolean' ? item.selected : true,
      }));
    }
  } catch {
    // Fall back cleanly
  }
  return fallbackRows.map((r) => ({ ...r }));
}

function loadSavedJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface NoticeState {
  type: 'error' | 'info';
  text: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [rows, setRows] = useState<IngredientRow[]>(loadInitialRows);
  const [calculatedRows, setCalculatedRows] = useState<IngredientRow[]>(() =>
    loadInitialCalcRows(rows)
  );
  const [memories, setMemories] = useState<MemoryRecipe[]>(() =>
    loadSavedJson<MemoryRecipe[]>(MEMORY_STORAGE_KEY, [])
  );
  const [calcHistory, setCalcHistory] = useState<CalculationHistoryItem[]>(() =>
    loadSavedJson<CalculationHistoryItem[]>(HISTORY_STORAGE_KEY, [])
  );
  const [decimals, setDecimals] = useState<number>(() =>
    loadSavedJson<number>(DECIMALS_STORAGE_KEY, 2)
  );

  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<{
    id: string;
    field: keyof Omit<IngredientRow, 'id'>;
  } | null>(null);

  const [isSelectorOpen, setIsSelectorOpen] = useState(true);
  const [isIngredientInputOpen, setIsIngredientInputOpen] = useState(true);
  const [isCalculatorModalOpen, setIsCalculatorModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const [adConsent, setAdConsent] = useState<AdConsentState>(() =>
    loadSavedJson<AdConsentState>(AD_CONSENT_STORAGE_KEY, {
      choice: 'unset',
      updatedAt: null,
      policyVersion: PRIVACY_POLICY_VERSION,
    })
  );
  const [sessionAdFreeByReward, setSessionAdFreeByReward] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultsAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ROWS_STORAGE_KEY, JSON.stringify(rows));
    } catch {
      // Ignore storage quota errors
    }
  }, [rows]);

  useEffect(() => {
    try {
      localStorage.setItem(CALC_STORAGE_KEY, JSON.stringify(calculatedRows));
    } catch {
      // Ignore storage quota errors
    }
  }, [calculatedRows]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // Ignore storage quota errors
    }
  }, [memories]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(calcHistory));
    } catch {
      // Ignore storage quota errors
    }
  }, [calcHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(DECIMALS_STORAGE_KEY, JSON.stringify(decimals));
    } catch {
      // Ignore storage quota errors
    }
  }, [decimals]);

  useEffect(() => {
    try {
      localStorage.setItem(AD_CONSENT_STORAGE_KEY, JSON.stringify(adConsent));
    } catch {
      // Ignore storage quota errors
    }
  }, [adConsent]);

  useEffect(() => {
    const unsub = admobService.subscribe((snap) => {
      setSessionAdFreeByReward(snap.sessionBannerOptOutByReward);
    });
    return unsub;
  }, []);

  useEffect(() => {
    void admobService.syncHomeBanner(activeTab === 'home', adConsent);
  }, [activeTab, adConsent]);

  // Only run nutrition formulas on the committed calculatedRows snapshot (updated via HITUNG (=))
  const { computedRows: calculatedComputed, summary } = useMemo(
    () => computeNutritionData(calculatedRows),
    [calculatedRows]
  );

  // Merge live editable selected inputs with committed calculated outputs, numbered sequentially 1..N
  const computedRows = useMemo(() => {
    const calcMap = new Map(calculatedComputed.map((c) => [c.id, c]));
    return rows
      .filter((row) => row.selected !== false)
      .map((row, index) => {
        const calc = calcMap.get(row.id);
        return {
          ...row,
          rowNumber: index + 1,
          actualLevelNum: parseNumericInput(row.actualLevel),
          prLevelNum: parseNumericInput(row.prLevel),
          analysisNum: parseNumericInput(row.analysis),
          actualContribution: calc?.actualContribution ?? 0,
          prContribution: calc?.prContribution ?? 0,
          actualContributionPct: calc?.actualContributionPct ?? 0,
          prContributionPct: calc?.prContributionPct ?? 0,
        };
      });
  }, [rows, calculatedComputed]);

  const hasPendingChanges = useMemo(() => {
    if (rows.length !== calculatedRows.length) return true;
    for (let i = 0; i < rows.length; i++) {
      const a = rows[i];
      const b = calculatedRows[i];
      if (
        a.id !== b.id ||
        (a.selected !== false) !== (b.selected !== false) ||
        a.actualLevel !== b.actualLevel ||
        a.prLevel !== b.prLevel ||
        a.analysis !== b.analysis
      ) {
        return true;
      }
    }
    return false;
  }, [rows, calculatedRows]);

  const handleToggleIngredient = (id: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, selected: row.selected === false } : row
      )
    );
  };

  const handleSelectAllIngredients = () => {
    setRows((prev) => prev.map((row) => ({ ...row, selected: true })));
  };

  const handleClearAllIngredients = () => {
    setRows((prev) => prev.map((row) => ({ ...row, selected: false })));
  };

  const handleUpdateCell = (
    id: string,
    field: keyof Omit<IngredientRow, 'id'>,
    value: string
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleAddIngredient = () => {
    const newRow = createEmptyRow();
    setRows((prev) => [...prev, newRow]);
    setCalculatedRows((prev) => [...prev, { ...newRow }]);
    setSelectedRowId(newRow.id);
    setActiveTab('home');
    setNotice({
      type: 'info',
      text: 'Baris bahan baku baru berhasil ditambahkan.',
    });
  };

  const handleDeleteRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    setCalculatedRows((prev) => prev.filter((r) => r.id !== id));
    if (selectedRowId === id) {
      setSelectedRowId(null);
    }
  };

  // CE: Clear current/focused active input value to 0.00000
  const handleClearEntry = () => {
    if (
      focusedField &&
      rows.some((r) => r.id === focusedField.id && r.selected !== false)
    ) {
      const resetVal =
        focusedField.field === 'ingredientName' ? '' : '0.00000';
      handleUpdateCell(focusedField.id, focusedField.field, resetVal);
      setNotice({
        type: 'info',
        text: 'Nilai input aktif dikembalikan ke 0.00000 (CE).',
      });
      return;
    }
    if (
      selectedRowId &&
      rows.some((r) => r.id === selectedRowId && r.selected !== false)
    ) {
      handleUpdateCell(selectedRowId, 'actualLevel', '0.00000');
      setNotice({
        type: 'info',
        text: 'Nilai input bahan terpilih dikembalikan ke 0.00000 (CE).',
      });
    }
  };

  // C: Reset all numeric input values & results to 0.00000 / 0.00 while preserving ingredient names, Memory, and History
  const handleClearAllLevels = () => {
    const zeroed = rows.map((row) => ({
      ...row,
      actualLevel: '0.00000',
      prLevel: '0.00000',
      analysis: '0.00000',
    }));
    setRows(zeroed);
    setCalculatedRows(zeroed.map((r) => ({ ...r })));
    setNotice({
      type: 'info',
      text: 'Seluruh nilai input & hasil dikembalikan ke nol (C). Memory dan History tetap tersimpan.',
    });
  };

  // HITUNG (=): Execute all nutrition formulas on selected ingredients and update results + History
  const handleCalculate = () => {
    const snapshot = rows.map((r) => ({ ...r }));
    const selectedIds = snapshot
      .filter((r) => r.selected !== false)
      .map((r) => r.id);

    setCalculatedRows(snapshot);
    const calculated = computeNutritionData(snapshot);

    const entry: CalculationHistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      summary: calculated.summary,
      rows: snapshot,
      selectedIds,
    };

    setCalcHistory((prev) => [entry, ...prev.slice(0, 29)]);
    setNotice({
      type: 'info',
      text: `Perhitungan selesai (${selectedIds.length} bahan) · Actual ${formatDecimals(calculated.summary.totalActualContribution, decimals)} vs PR ${formatDecimals(calculated.summary.totalPrContribution, decimals)}.`,
    });

    resultsAnchorRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // SIMPAN: Save recipe, selected ingredients, inputs, and calculation results to Memory
  const handleSaveToMemory = (customName?: string) => {
    const snapshot = rows.map((r) => ({ ...r }));
    const selectedIds = snapshot
      .filter((r) => r.selected !== false)
      .map((r) => r.id);
    const calcResult = computeNutritionData(snapshot);
    const name =
      customName && customName.length > 0
        ? customName
        : `Recipe ${memories.length + 1} (${new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          })})`;

    const newMemory: MemoryRecipe = {
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      savedAt: new Date().toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      rows: snapshot,
      selectedIds,
      computedRows: calcResult.computedRows,
      totalActualContribution: calcResult.summary.totalActualContribution,
      totalPrContribution: calcResult.summary.totalPrContribution,
    };

    setMemories((prev) => [newMemory, ...prev]);
    setNotice({
      type: 'info',
      text: `Recipe "${name}" (${selectedIds.length} bahan) disimpan ke Memory.`,
    });
  };

  const handleLoadMemory = (memory: MemoryRecipe) => {
    const selectedSet = memory.selectedIds ? new Set(memory.selectedIds) : null;
    const loaded = memory.rows.map((r) => ({
      ...r,
      selected: selectedSet ? selectedSet.has(r.id) : r.selected !== false,
    }));
    const activeCount = loaded.filter((r) => r.selected !== false).length;
    setRows(loaded);
    setCalculatedRows(loaded.map((r) => ({ ...r })));
    setActiveTab('home');
    setNotice({
      type: 'info',
      text: `Recipe "${memory.name}" berhasil dimuat (${activeCount} bahan dipilih).`,
    });
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const handleRestoreHistory = (item: CalculationHistoryItem) => {
    const selectedSet = item.selectedIds ? new Set(item.selectedIds) : null;
    const restored = item.rows.map((r) => ({
      ...r,
      selected: selectedSet ? selectedSet.has(r.id) : r.selected !== false,
    }));
    const activeCount = restored.filter((r) => r.selected !== false).length;
    setRows(restored);
    setCalculatedRows(restored.map((r) => ({ ...r })));
    setActiveTab('home');
    setNotice({
      type: 'info',
      text: `Data perhitungan dari ${item.timestamp} dipulihkan (${activeCount} bahan dipilih).`,
    });
  };

  // Reset Data: restore all 19 default ingredients to 0.00000 without deleting Memory or History
  const handleConfirmReset = () => {
    const freshDefaults = createDefaultRows();
    setRows(freshDefaults);
    setCalculatedRows(freshDefaults.map((r) => ({ ...r })));
    setSelectedRowId(null);
    setFocusedField(null);
    setIsResetModalOpen(false);
    setActiveTab('home');
    setNotice({
      type: 'info',
      text: 'Seluruh nilai direset ke 0.00000. Memory dan History tetap aman.',
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const importedRows = await importNutritionFromExcel(file);
      const zeroedCalc = importedRows.map((r) => ({
        ...r,
        actualLevel: '0.00000',
        prLevel: '0.00000',
        analysis: '0.00000',
      }));
      setRows(importedRows);
      setCalculatedRows(zeroedCalc);
      setSelectedRowId(null);
      setActiveTab('home');
      setNotice({
        type: 'info',
        text: `Berhasil mengimpor ${importedRows.length} baris dari "${file.name}". Tekan HITUNG (=) untuk menghitung.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Gagal membaca file Excel yang dipilih.',
      });
    }
  };

  const handleExportExcel = () => {
    exportNutritionToExcel(computedRows, summary);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleTabChange = (nextTab: NavTab) => {
    const prevTab = activeTab;
    setActiveTab(nextTab);
    void admobService.maybeShowTransitionInterstitial(
      prevTab,
      nextTab,
      adConsent
    );
  };

  const handleSelectAdConsent = (
    choice: Exclude<AdConsentChoice, 'unset'>
  ) => {
    const updated: AdConsentState = {
      choice,
      updatedAt: new Date().toISOString(),
      policyVersion: PRIVACY_POLICY_VERSION,
    };
    setAdConsent(updated);
    void admobService.initialize(updated);
    setNotice({
      type: 'info',
      text:
        choice === 'personalized'
          ? 'Preferensi iklan terpersonalisasi disimpan.'
          : 'Preferensi iklan non-personal disimpan.',
    });
  };

  const handleWatchRewardedAd = async () => {
    const result = await admobService.showOptionalRewardedAd(adConsent);
    if (result.rewarded) {
      setNotice({
        type: 'info',
        text: 'Terima kasih! Banner iklan disembunyikan untuk sesi ini.',
      });
    } else if (result.reason === 'consent_required') {
      setNotice({
        type: 'info',
        text: 'Silakan pilih preferensi persetujuan privasi iklan terlebih dahulu di halaman ini.',
      });
    } else if (result.reason === 'unavailable_web') {
      setNotice({
        type: 'info',
        text: 'Iklan sukarela (Rewarded Ad) hanya aktif pada aplikasi Android Google Play. Semua fitur kalkulator tetap dapat digunakan penuh.',
      });
    } else {
      setNotice({
        type: 'info',
        text: 'Iklan sedang tidak tersedia. Seluruh fitur kalkulator tetap berjalan normal.',
      });
    }
  };

  return (
    <div className="min-h-screen nutrition-canvas text-[#0F294A] pb-20 lg:pb-8">
      {/* Hidden Excel File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Import Excel file"
      />

      {/* Glossy Bright Blue Header */}
      <header className="glossy-header text-white no-print pt-safe">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2">
          {/* Left: Calculator Icon + Title & Subtitle */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsCalculatorModalOpen(true)}
              aria-label="Buka Kalkulator Standar"
              title="Buka Kalkulator Standar"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 flex items-center justify-center shrink-0 transition"
            >
              <Calculator className="w-5 h-5 sm:w-6 sm:h-6 text-[#FDE047]" />
            </button>

            <div className="min-w-0">
              <h1 className="text-sm sm:text-xl font-extrabold tracking-tight leading-tight truncate drop-shadow-xs">
                NUTRITION CALCULATOR
              </h1>
              <p className="text-[11px] sm:text-xs text-blue-100 truncate">
                Recipe Analysis · Actual vs Planned Recipe
              </p>
            </div>
          </div>

          {/* Right: Compact Icon Buttons (History, Memory, Settings) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Desktop Tab Switcher */}
            <nav
              aria-label="Desktop navigation"
              className="hidden lg:flex items-center gap-1 mr-2 bg-black/15 p-1 rounded-xl border border-white/15"
            >
              {(
                [
                  { id: 'home', label: 'Home', Icon: Home },
                  { id: 'memory', label: 'Memory', Icon: Database },
                  { id: 'history', label: 'History', Icon: History },
                  { id: 'settings', label: 'Settings', Icon: Settings },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleTabChange(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    activeTab === id
                      ? 'bg-white text-[#0A4D9E] shadow-xs'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => handleTabChange('history')}
              aria-label="History"
              title="History"
              className={`min-w-[40px] min-h-[40px] px-2.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                activeTab === 'history'
                  ? 'bg-[#16A34A] border-[#86EFAC] text-white'
                  : 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">History</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('memory')}
              aria-label="Memory"
              title="Memory"
              className={`min-w-[40px] min-h-[40px] px-2.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                activeTab === 'memory'
                  ? 'bg-[#7C3AED] border-purple-300 text-white'
                  : 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span className="hidden sm:inline">Memory</span>
            </button>

            <PWAInstallHeaderButton />

            <button
              type="button"
              onClick={() => handleTabChange('settings')}
              aria-label="Settings"
              title="Settings"
              className={`min-w-[40px] min-h-[40px] px-2.5 rounded-xl border inline-flex items-center justify-center transition ${
                activeTab === 'settings'
                  ? 'bg-white text-[#0A4D9E] border-white'
                  : 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Print-Only Report Header */}
      <div className="hidden print:block mb-4 pb-3 border-b-2 border-[#0F294A]">
        <div className="flex items-baseline justify-between">
          <h1 className="text-xl font-bold text-[#0F294A]">
            NUTRITION CALCULATOR
          </h1>
          <span className="text-xs text-slate-600 font-mono">
            Printed: {new Date().toLocaleString()}
          </span>
        </div>
        <p className="text-xs text-slate-600 mt-0.5">
          Recipe Analysis · Actual Recipe vs Planned Recipe (PR) Report
        </p>
      </div>

      {/* Main Vertical Mobile-First Container (expands cleanly on Desktop) */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-3.5 sm:py-5 space-y-3.5 sm:space-y-4">
        <PWAInstallBanner />
        <AdConsentBanner
          visible={adConsent.choice === 'unset'}
          onSelectConsent={handleSelectAdConsent}
          onOpenPrivacyPolicy={() => setIsPrivacyModalOpen(true)}
        />

        {/* Inline Dismissible Feedback */}
        {notice && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={`no-print px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-2 shadow-xs ${
              notice.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-white border-[#93C5FD] text-[#0A4D9E]'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup pesan"
              className="p-1 rounded hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: HOME (Vertical 9:16 Workflow on Mobile, Full ERP on Desktop) */}
        {activeTab === 'home' && (
          <div className="space-y-3.5 sm:space-y-4">
            {/* 0. INGREDIENT SELECTOR (Pilih Bahan Baku) */}
            <IngredientSelector
              rows={rows}
              isOpen={isSelectorOpen}
              onToggleOpen={() => setIsSelectorOpen((p) => !p)}
              onToggleIngredient={handleToggleIngredient}
              onSelectAll={handleSelectAllIngredients}
              onClearAll={handleClearAllIngredients}
            />

            {/* 1. INPUT BAHAN BAKU (Filtered by Selected Ingredients, 2 Columns on Mobile) */}
            <section
              aria-label="Input Bahan Baku"
              className="no-print mobile-panel rounded-2xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setIsIngredientInputOpen((p) => !p)}
                aria-expanded={isIngredientInputOpen}
                className="w-full glossy-section-bar px-3.5 sm:px-4 py-2.5 text-white flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2">
                  <Leaf className="w-4 h-4 text-[#86EFAC] shrink-0" />
                  <span className="text-sm font-bold tracking-tight">
                    Input Bahan Baku
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-blue-100">
                    {computedRows.length} Bahan Baku
                  </span>
                  {isIngredientInputOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </button>

              {isIngredientInputOpen && (
                <div className="p-2.5 sm:p-4 bg-[#F8FBFF]">
                  {computedRows.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#93C5FD] bg-white p-5 text-center space-y-2.5">
                      <p className="text-xs sm:text-sm font-medium text-slate-600">
                        Belum ada bahan baku yang dipilih. Centang bahan baku pada panel{' '}
                        <span className="font-bold text-[#0D67D1]">Pilih Bahan Baku</span> di atas.
                      </p>
                      <button
                        type="button"
                        onClick={handleSelectAllIngredients}
                        className="glossy-blue-btn px-4 py-2 rounded-lg text-xs font-bold text-[#0D67D1] inline-flex items-center justify-center"
                      >
                        Pilih Semua Bahan Baku
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-2.5">
                      {computedRows.map((row) => (
                        <div
                          key={row.id}
                          onClick={() => setSelectedRowId(row.id)}
                          className="rounded-xl border border-[#BFDBFE] bg-white p-2 sm:p-3 transition-colors"
                        >
                          {/* Card Title: Sequential Number + Ingredient Name */}
                          <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
                            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#0D67D1] text-white font-mono tabular-nums text-[10px] sm:text-[11px] font-bold flex items-center justify-center shrink-0">
                              {row.rowNumber}
                            </span>
                            <h3
                              title={row.ingredientName}
                              className="text-xs sm:text-sm font-bold text-[#0F294A] truncate"
                            >
                              {row.ingredientName || `Bahan ${row.rowNumber}`}
                            </h3>
                          </div>

                          {/* 3 Manual Inputs: Compact vertical rows in 2-col mobile, 3-col grid on sm+ */}
                          <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-3 sm:gap-1.5">
                            <div className="flex items-center gap-1 sm:block">
                              <label className="w-[58px] shrink-0 sm:w-auto sm:block text-[10px] font-semibold text-[#0F294A] sm:mb-1 truncate">
                                Level (%)
                              </label>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.actualLevel}
                                onFocus={() => {
                                  setSelectedRowId(row.id);
                                  setFocusedField({
                                    id: row.id,
                                    field: 'actualLevel',
                                  });
                                }}
                                onChange={(e) =>
                                  handleUpdateCell(
                                    row.id,
                                    'actualLevel',
                                    e.target.value
                                  )
                                }
                                placeholder="0.00000"
                                aria-label={`${row.ingredientName} Level (%)`}
                                className="flex-1 min-w-0 sm:w-full h-8 sm:h-10 px-1.5 sm:px-2 text-[11px] sm:text-xs font-mono tabular-nums text-right text-[#0F294A] bg-[#F8FBFF] border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-[#0D67D1] focus:ring-2 focus:ring-[#93C5FD]"
                              />
                            </div>

                            <div className="flex items-center gap-1 sm:block">
                              <label className="w-[58px] shrink-0 sm:w-auto sm:block text-[10px] font-semibold text-[#854D0E] sm:mb-1 truncate">
                                PR Level (%)
                              </label>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.prLevel}
                                onFocus={() => {
                                  setSelectedRowId(row.id);
                                  setFocusedField({
                                    id: row.id,
                                    field: 'prLevel',
                                  });
                                }}
                                onChange={(e) =>
                                  handleUpdateCell(
                                    row.id,
                                    'prLevel',
                                    e.target.value
                                  )
                                }
                                placeholder="0.00000"
                                aria-label={`${row.ingredientName} PR Level (%)`}
                                className="flex-1 min-w-0 sm:w-full h-8 sm:h-10 px-1.5 sm:px-2 text-[11px] sm:text-xs font-mono tabular-nums text-right text-[#422006] bg-[#FEFCE8] border border-[#EAB308] rounded-lg focus:bg-white focus:outline-none focus:border-[#CA8A04] focus:ring-2 focus:ring-[#FDE047]"
                              />
                            </div>

                            <div className="flex items-center gap-1 sm:block">
                              <label className="w-[58px] shrink-0 sm:w-auto sm:block text-[10px] font-semibold text-[#0F294A] sm:mb-1 truncate">
                                Analysis (%)
                              </label>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.analysis}
                                onFocus={() => {
                                  setSelectedRowId(row.id);
                                  setFocusedField({
                                    id: row.id,
                                    field: 'analysis',
                                  });
                                }}
                                onChange={(e) =>
                                  handleUpdateCell(
                                    row.id,
                                    'analysis',
                                    e.target.value
                                  )
                                }
                                placeholder="0.00000"
                                aria-label={`${row.ingredientName} Analysis (%)`}
                                className="flex-1 min-w-0 sm:w-full h-8 sm:h-10 px-1.5 sm:px-2 text-[11px] sm:text-xs font-mono tabular-nums text-right text-[#0F294A] bg-[#F8FBFF] border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:border-[#0D67D1] focus:ring-2 focus:ring-[#93C5FD]"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* 2. CALCULATION BUTTONS (HITUNG (=), CE, C, SIMPAN (MEMORY), RIWAYAT (HISTORY)) */}
            <section
              aria-label="Tombol Perhitungan"
              className="no-print mobile-panel rounded-2xl p-3 sm:p-4 space-y-2.5"
            >
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {/* HITUNG (=) Primary Green */}
                <button
                  type="button"
                  onClick={handleCalculate}
                  className="col-span-2 sm:col-span-1 glossy-green-btn min-h-[48px] px-4 rounded-xl text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 transition active:scale-[0.98]"
                >
                  <Calculator className="w-4 h-4" />
                  <span>HITUNG (=)</span>
                </button>

                {/* CE */}
                <button
                  type="button"
                  onClick={handleClearEntry}
                  className="glossy-blue-btn min-h-[46px] px-3 rounded-xl text-xs sm:text-sm font-bold text-[#0F294A] inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                >
                  <Eraser className="w-4 h-4 text-[#0D67D1]" />
                  <span>CE</span>
                </button>

                {/* C */}
                <button
                  type="button"
                  onClick={handleClearAllLevels}
                  className="glossy-blue-btn min-h-[46px] px-3 rounded-xl text-xs sm:text-sm font-bold text-[#0F294A] inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                >
                  <Trash2 className="w-4 h-4 text-[#0D67D1]" />
                  <span>C</span>
                </button>

                {/* SIMPAN (MEMORY) */}
                <button
                  type="button"
                  onClick={() => handleSaveToMemory()}
                  className="glossy-blue-btn min-h-[46px] px-2 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold text-[#0F294A] inline-flex items-center justify-center gap-1 transition active:scale-[0.98] leading-tight text-center"
                >
                  <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0D67D1] shrink-0" />
                  <span>SIMPAN (MEMORY)</span>
                </button>

                {/* RIWAYAT (HISTORY) */}
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="glossy-blue-btn min-h-[46px] px-2 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold text-[#0F294A] inline-flex items-center justify-center gap-1 transition active:scale-[0.98] leading-tight text-center"
                >
                  <History className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0D67D1] shrink-0" />
                  <span>RIWAYAT (HISTORY)</span>
                </button>
              </div>

              {/* Desktop Quick Data Actions */}
              <div className="hidden lg:flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0D67D1] bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg hover:bg-blue-100 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Bahan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsResetModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Data</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleImportClick}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#0D67D1]" />
                    <span>Import Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintReport}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0F294A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-600" />
                    <span>Print Report</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 4. SUMMARY & HASIL PERHITUNGAN */}
            <div ref={resultsAnchorRef} className="space-y-3.5 sm:space-y-4">
              <SummaryComparison
                summary={summary}
                decimals={decimals}
                hasPendingChanges={hasPendingChanges}
              />

              {/* Mobile Vertical Collapsible Result Cards */}
              <MobileResultCards
                rows={computedRows}
                decimals={decimals}
                onUpdateCell={handleUpdateCell}
                onDeleteRow={handleDeleteRow}
              />

              {/* Desktop ERP Table & Print View */}
              <IngredientTable
                rows={computedRows}
                summary={summary}
                decimals={decimals}
                selectedRowId={selectedRowId}
                onSelectRow={setSelectedRowId}
                onUpdateCell={handleUpdateCell}
                onDeleteRow={handleDeleteRow}
              />
            </div>
          </div>
        )}

        {/* TAB 2: MEMORY */}
        {activeTab === 'memory' && (
          <div className="no-print">
            <MemoryView
              memories={memories}
              decimals={decimals}
              onSaveCurrent={handleSaveToMemory}
              onLoadMemory={handleLoadMemory}
              onDeleteMemory={handleDeleteMemory}
            />
          </div>
        )}

        {/* TAB 3: HISTORY */}
        {activeTab === 'history' && (
          <div className="no-print">
            <HistoryView
              history={calcHistory}
              decimals={decimals}
              onRestoreHistory={handleRestoreHistory}
              onClearHistory={() => setCalcHistory([])}
            />
          </div>
        )}

        {/* TAB 4: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="no-print">
            <SettingsView
              decimals={decimals}
              onChangeDecimals={setDecimals}
              onAddIngredient={handleAddIngredient}
              onImportExcel={handleImportClick}
              onExportExcel={handleExportExcel}
              onPrintReport={handlePrintReport}
              onResetDefault={() => setIsResetModalOpen(true)}
              onOpenCalculator={() => setIsCalculatorModalOpen(true)}
              adConsent={adConsent}
              onChangeAdConsent={handleSelectAdConsent}
              onOpenPrivacyPolicy={() => setIsPrivacyModalOpen(true)}
              onWatchRewardedAd={() => void handleWatchRewardedAd()}
              sessionAdFreeByReward={sessionAdFreeByReward}
            />
          </div>
        )}

        {/* Ensure Summary + Table still print if user clicks Print from Settings */}
        {activeTab !== 'home' && (
          <div className="hidden print:block space-y-4">
            <SummaryComparison summary={summary} decimals={decimals} />
            <IngredientTable
              rows={computedRows}
              summary={summary}
              decimals={decimals}
              selectedRowId={selectedRowId}
              onSelectRow={setSelectedRowId}
              onUpdateCell={handleUpdateCell}
              onDeleteRow={handleDeleteRow}
            />
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Fixed, iPhone Safe-Area Aware) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glossy-header border-t border-white/25 pb-safe no-print"
      >
        <div className="grid grid-cols-4 items-center h-15">
          {(
            [
              { id: 'home', label: 'Home', Icon: Home },
              { id: 'memory', label: 'Memory', Icon: Database },
              { id: 'history', label: 'History', Icon: History },
              { id: 'settings', label: 'Settings', Icon: Settings },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleTabChange(id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition ${
                  active
                    ? 'bg-white/20 text-white border-t-2 border-[#FDE047]'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-bold tracking-tight">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Standard Windows Calculator Drawer / Modal */}
      {isCalculatorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Standard Calculator"
        >
          <div className="w-full sm:max-w-sm bg-[#F7F9FC] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
            <div className="glossy-section-bar px-4 py-2.5 text-white flex items-center justify-between">
              <span className="text-sm font-bold">Kalkulator Standar</span>
              <button
                type="button"
                onClick={() => setIsCalculatorModalOpen(false)}
                aria-label="Tutup Kalkulator"
                className="p-1 rounded hover:bg-white/20 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <WindowsCalculator isActive={isCalculatorModalOpen} />
          </div>
        </div>
      )}

      <ConfirmResetModal
        isOpen={isResetModalOpen}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />

      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />

      <AdBannerSlot visibleOnTab={activeTab === 'home'} />

      <OfflineIndicator />
    </div>
  );
}
