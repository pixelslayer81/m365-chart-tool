import { useEffect, useRef } from 'react';
import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';
import { createFormulaEngine, type FormulaEngine } from '@data/formulas/formula-engine.ts';

export function useFormulaEval() {
  const cells = useSpreadsheetStore((s) => s.cells);
  const setCellComputed = useSpreadsheetStore((s) => s.setCellComputed);
  const engineRef = useRef<FormulaEngine | null>(null);

  // Initialize engine
  useEffect(() => {
    const lookup = (id: string) => useSpreadsheetStore.getState().cells[id];
    createFormulaEngine(lookup).then((engine) => {
      engineRef.current = engine;
    });
  }, []);

  // Re-evaluate all formulas when cells change
  useEffect(() => {
    if (!engineRef.current) return;
    const engine = engineRef.current;

    for (const [id, cell] of Object.entries(cells)) {
      if (cell.formula) {
        const result = engine.compute(cell.formula);
        if (result !== cell.computedValue) {
          setCellComputed(id, result);
        }
      }
    }
  }, [cells, setCellComputed]);

  return { engine: engineRef.current };
}
