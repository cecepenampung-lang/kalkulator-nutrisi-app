import { useCallback, useEffect, useState } from 'react';
import { Delete, History, Trash2, X } from 'lucide-react';

type Operator = '+' | '-' | '×' | '÷';

interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
}

interface WindowsCalculatorProps {
  isActive?: boolean;
}

function formatCalcResult(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Number(value.toFixed(4));
  if (Object.is(rounded, -0)) return '0';
  return String(rounded);
}

function performBinaryOperation(
  a: number,
  b: number,
  op: Operator
): number | 'DIV_ZERO' {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      if (b === 0) return 'DIV_ZERO';
      return a / b;
  }
}

export function WindowsCalculator({ isActive = true }: WindowsCalculatorProps) {
  const [display, setDisplay] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [pendingOperator, setPendingOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState<boolean>(false);
  const [lastRepeatOp, setLastRepeatOp] = useState<{
    operator: Operator;
    operand: number;
  } | null>(null);
  const [errorState, setErrorState] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const handleClear = useCallback(() => {
    setDisplay('0');
    setExpression('');
    setFirstOperand(null);
    setPendingOperator(null);
    setWaitingForOperand(false);
    setLastRepeatOp(null);
    setErrorState(false);
  }, []);

  const handleClearEntry = useCallback(() => {
    if (errorState) {
      handleClear();
      return;
    }
    setDisplay('0');
    setWaitingForOperand(false);
  }, [errorState, handleClear]);

  const handleDigit = useCallback(
    (digit: string) => {
      if (errorState) {
        setDisplay(digit);
        setExpression('');
        setFirstOperand(null);
        setPendingOperator(null);
        setWaitingForOperand(false);
        setLastRepeatOp(null);
        setErrorState(false);
        return;
      }

      if (waitingForOperand) {
        setDisplay(digit);
        setWaitingForOperand(false);
        return;
      }

      setDisplay((prev) => {
        if (prev === '0') return digit;
        if (prev.length >= 16) return prev;
        return prev + digit;
      });
    },
    [errorState, waitingForOperand]
  );

  const handleDecimal = useCallback(() => {
    if (errorState) {
      setDisplay('0.');
      setExpression('');
      setFirstOperand(null);
      setPendingOperator(null);
      setWaitingForOperand(false);
      setErrorState(false);
      return;
    }

    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }

    setDisplay((prev) => (prev.includes('.') ? prev : `${prev}.`));
  }, [errorState, waitingForOperand]);

  const handleBackspace = useCallback(() => {
    if (errorState) {
      handleClear();
      return;
    }
    if (waitingForOperand) return;

    setDisplay((prev) => {
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-'))) {
        return '0';
      }
      return prev.slice(0, -1);
    });
  }, [errorState, waitingForOperand, handleClear]);

  const handleOperator = useCallback(
    (nextOp: Operator) => {
      if (errorState) return;

      const inputValue = Number(display);
      if (!Number.isFinite(inputValue)) return;

      if (firstOperand !== null && pendingOperator && !waitingForOperand) {
        const result = performBinaryOperation(
          firstOperand,
          inputValue,
          pendingOperator
        );
        if (result === 'DIV_ZERO') {
          setDisplay('Cannot divide by zero');
          setExpression(`${formatCalcResult(firstOperand)} ${pendingOperator}`);
          setFirstOperand(null);
          setPendingOperator(null);
          setWaitingForOperand(true);
          setErrorState(true);
          return;
        }
        const formatted = formatCalcResult(result);
        setDisplay(formatted);
        setFirstOperand(Number(formatted));
        setExpression(`${formatted} ${nextOp}`);
      } else {
        const formatted = formatCalcResult(inputValue);
        setFirstOperand(inputValue);
        setExpression(`${formatted} ${nextOp}`);
      }

      setPendingOperator(nextOp);
      setWaitingForOperand(true);
      setLastRepeatOp(null);
    },
    [display, errorState, firstOperand, pendingOperator, waitingForOperand]
  );

  const handlePercent = useCallback(() => {
    if (errorState) return;
    const currentVal = Number(display);
    if (!Number.isFinite(currentVal)) return;

    let pctValue: number;
    if (
      firstOperand !== null &&
      (pendingOperator === '+' || pendingOperator === '-')
    ) {
      pctValue = (firstOperand * currentVal) / 100;
    } else {
      pctValue = currentVal / 100;
    }

    const formatted = formatCalcResult(pctValue);
    setDisplay(formatted);
    setWaitingForOperand(false);

    if (firstOperand !== null && pendingOperator) {
      setExpression(
        `${formatCalcResult(firstOperand)} ${pendingOperator} ${formatted}`
      );
    } else {
      setExpression(`${formatted}`);
    }
  }, [display, errorState, firstOperand, pendingOperator]);

  const handleEquals = useCallback(() => {
    if (errorState) {
      handleClear();
      return;
    }

    const currentVal = Number(display);
    if (!Number.isFinite(currentVal)) return;

    if (firstOperand !== null && pendingOperator) {
      const result = performBinaryOperation(
        firstOperand,
        currentVal,
        pendingOperator
      );

      const fullExpression = `${formatCalcResult(firstOperand)} ${pendingOperator} ${formatCalcResult(currentVal)} =`;

      if (result === 'DIV_ZERO') {
        setDisplay('Cannot divide by zero');
        setExpression(fullExpression);
        setFirstOperand(null);
        setPendingOperator(null);
        setWaitingForOperand(true);
        setErrorState(true);
        return;
      }

      const formatted = formatCalcResult(result);
      setDisplay(formatted);
      setExpression(fullExpression);
      setLastRepeatOp({ operator: pendingOperator, operand: currentVal });
      setFirstOperand(null);
      setPendingOperator(null);
      setWaitingForOperand(true);

      setHistory((prev) => [
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          expression: fullExpression,
          result: formatted,
        },
        ...prev.slice(0, 29),
      ]);
      return;
    }

    if (lastRepeatOp) {
      const result = performBinaryOperation(
        currentVal,
        lastRepeatOp.operand,
        lastRepeatOp.operator
      );
      const fullExpression = `${formatCalcResult(currentVal)} ${lastRepeatOp.operator} ${formatCalcResult(lastRepeatOp.operand)} =`;

      if (result === 'DIV_ZERO') {
        setDisplay('Cannot divide by zero');
        setExpression(fullExpression);
        setErrorState(true);
        return;
      }

      const formatted = formatCalcResult(result);
      setDisplay(formatted);
      setExpression(fullExpression);
      setWaitingForOperand(true);
      setHistory((prev) => [
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          expression: fullExpression,
          result: formatted,
        },
        ...prev.slice(0, 29),
      ]);
    }
  }, [
    display,
    errorState,
    firstOperand,
    handleClear,
    lastRepeatOp,
    pendingOperator,
  ]);

  useEffect(() => {
    if (!isActive) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === '.' || e.key === ',') {
        e.preventDefault();
        handleDecimal();
      } else if (e.key === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (e.key === '-') {
        e.preventDefault();
        handleOperator('-');
      } else if (e.key === '*') {
        e.preventDefault();
        handleOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === '%') {
        e.preventDefault();
        handlePercent();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (e.key === 'Delete') {
        e.preventDefault();
        handleClearEntry();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isActive,
    handleBackspace,
    handleClear,
    handleClearEntry,
    handleDecimal,
    handleDigit,
    handleEquals,
    handleOperator,
    handlePercent,
  ]);

  const displayTextSize = errorState
    ? 'text-xl sm:text-2xl'
    : display.length > 13
      ? 'text-2xl sm:text-3xl'
      : display.length > 9
        ? 'text-3xl sm:text-4xl'
        : 'text-[42px] sm:text-[50px]';

  return (
    <section
      aria-label="Standard Calculator"
      className="fluent-card rounded-xl overflow-hidden relative flex flex-col h-full bg-[#F7F9FC]"
    >
      {/* Windows Calculator Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-[#F7F9FC]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#0F294A]">
            Standard
          </span>
        </div>

        <button
          type="button"
          onClick={() => setHistoryOpen((prev) => !prev)}
          aria-label="Toggle calculation history"
          aria-expanded={historyOpen}
          title="History"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            historyOpen
              ? 'bg-[#0F294A] text-white'
              : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#0F294A]'
          }`}
        >
          <History className="w-4 h-4" />
          <span>History</span>
          {history.length > 0 && (
            <span className="font-mono tabular-nums opacity-80">
              ({history.length})
            </span>
          )}
        </button>
      </div>

      {/* Large Numerical Display */}
      <div className="px-5 pt-4 pb-5 bg-[#F7F9FC]">
        <div
          aria-label="Calculation expression"
          className="min-h-[22px] text-right text-xs sm:text-sm font-mono tabular-nums text-slate-500 truncate"
        >
          {expression || '\u00A0'}
        </div>
        <div
          aria-live="polite"
          aria-label="Calculation result"
          className={`mt-1 text-right font-semibold font-mono tabular-nums tracking-tight leading-none min-h-[56px] flex items-end justify-end break-all ${
            errorState ? 'text-red-700' : 'text-[#0F294A]'
          } ${displayTextSize}`}
        >
          {display}
        </div>
      </div>

      {/* 4x5 Fluent Keypad */}
      <div className="p-2.5 sm:p-3 bg-[#F7F9FC] grid grid-cols-4 gap-1.5 sm:gap-2 flex-1">
        {/* Row 1 */}
        <button
          type="button"
          onClick={handleClearEntry}
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-[#F9FBFD] hover:bg-[#EFF4FA] border border-slate-200/80 text-sm font-semibold text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
        >
          CE
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-[#F9FBFD] hover:bg-[#EFF4FA] border border-slate-200/80 text-sm font-semibold text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
        >
          C
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Backspace"
          title="Backspace"
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-[#F9FBFD] hover:bg-[#EFF4FA] border border-slate-200/80 flex items-center justify-center text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
        >
          <Delete className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleOperator('÷')}
          aria-label="Divide"
          className={`fluent-key min-h-[54px] sm:min-h-[60px] rounded-md border text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0] ${
            pendingOperator === '÷' && waitingForOperand
              ? 'bg-[#0F294A] text-white border-[#0F294A]'
              : 'bg-[#F9FBFD] hover:bg-[#EFF4FA] border-slate-200/80 text-[#0F294A]'
          }`}
        >
          &divide;
        </button>

        {/* Row 2 */}
        {['7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => handleDigit(digit)}
            className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-white hover:bg-[#F8FAFC] border border-slate-200/90 text-lg font-semibold font-mono tabular-nums text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('×')}
          aria-label="Multiply"
          className={`fluent-key min-h-[54px] sm:min-h-[60px] rounded-md border text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0] ${
            pendingOperator === '×' && waitingForOperand
              ? 'bg-[#0F294A] text-white border-[#0F294A]'
              : 'bg-[#F9FBFD] hover:bg-[#EFF4FA] border-slate-200/80 text-[#0F294A]'
          }`}
        >
          &times;
        </button>

        {/* Row 3 */}
        {['4', '5', '6'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => handleDigit(digit)}
            className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-white hover:bg-[#F8FAFC] border border-slate-200/90 text-lg font-semibold font-mono tabular-nums text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('-')}
          aria-label="Subtract"
          className={`fluent-key min-h-[54px] sm:min-h-[60px] rounded-md border text-xl font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0] ${
            pendingOperator === '-' && waitingForOperand
              ? 'bg-[#0F294A] text-white border-[#0F294A]'
              : 'bg-[#F9FBFD] hover:bg-[#EFF4FA] border-slate-200/80 text-[#0F294A]'
          }`}
        >
          &minus;
        </button>

        {/* Row 4 */}
        {['1', '2', '3'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => handleDigit(digit)}
            className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-white hover:bg-[#F8FAFC] border border-slate-200/90 text-lg font-semibold font-mono tabular-nums text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('+')}
          aria-label="Add"
          className={`fluent-key min-h-[54px] sm:min-h-[60px] rounded-md border text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0] ${
            pendingOperator === '+' && waitingForOperand
              ? 'bg-[#0F294A] text-white border-[#0F294A]'
              : 'bg-[#F9FBFD] hover:bg-[#EFF4FA] border-slate-200/80 text-[#0F294A]'
          }`}
        >
          +
        </button>

        {/* Row 5 */}
        <button
          type="button"
          onClick={handlePercent}
          aria-label="Percentage"
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-[#F9FBFD] hover:bg-[#EFF4FA] border border-slate-200/80 text-base font-semibold text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
        >
          %
        </button>
        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-white hover:bg-[#F8FAFC] border border-slate-200/90 text-lg font-semibold font-mono tabular-nums text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
        >
          0
        </button>
        <button
          type="button"
          onClick={handleDecimal}
          aria-label="Decimal point"
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-white hover:bg-[#F8FAFC] border border-slate-200/90 text-lg font-bold font-mono text-[#0F294A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0067C0]"
        >
          .
        </button>
        <button
          type="button"
          onClick={handleEquals}
          aria-label="Equals"
          className="fluent-key min-h-[54px] sm:min-h-[60px] rounded-md bg-[#0067C0] hover:bg-[#005A9E] border border-[#005A9E] text-xl font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[#0067C0]"
        >
          =
        </button>
      </div>

      {/* History Overlay Drawer */}
      {historyOpen && (
        <div className="absolute inset-0 z-20 bg-white/95 backdrop-blur-md flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-[#F7F9FC]">
            <span className="text-sm font-semibold text-[#0F294A]">
              History
            </span>
            <div className="flex items-center gap-1.5">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  aria-label="Clear history"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history"
                className="p-1.5 rounded text-slate-500 hover:bg-slate-200/70 hover:text-[#0F294A] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {history.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 text-center px-4">
                There&apos;s no history yet.
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDisplay(item.result);
                    setExpression(item.expression);
                    setFirstOperand(null);
                    setPendingOperator(null);
                    setWaitingForOperand(false);
                    setErrorState(false);
                    setHistoryOpen(false);
                  }}
                  className="w-full text-right px-3 py-2.5 rounded-lg hover:bg-[#EFF4FA] border border-transparent hover:border-slate-200 transition-colors"
                >
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    {item.expression}
                  </div>
                  <div className="text-lg font-semibold font-mono tabular-nums text-[#0F294A] mt-0.5">
                    {item.result}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
