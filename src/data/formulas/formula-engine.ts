import type { Cell } from '@data/models/spreadsheet.types.ts';

// hot-formula-parser is a CJS module; handle default import
let ParserClass: any;
const initParser = async () => {
  const mod = await import('hot-formula-parser');
  ParserClass = (mod as any).default?.Parser ?? (mod as any).Parser;
};

// Eagerly initialize
const parserReady = initParser();

export type CellLookup = (cellId: string) => Cell | undefined;

export class FormulaEngine {
  private parser: any;
  private lookup: CellLookup;

  constructor(lookup: CellLookup) {
    this.lookup = lookup;
    this.parser = null;
  }

  async init(): Promise<void> {
    await parserReady;
    this.parser = new ParserClass();
    this.setupHooks();
  }

  private setupHooks(): void {
    // Called when parser encounters a cell reference like A1
    this.parser.on('callCellValue', (cellCoord: any, done: (value: any) => void) => {
      const col = String.fromCharCode(65 + cellCoord.column.index);
      const row = cellCoord.row.index + 1;
      const id = `${col}${row}`;
      const cell = this.lookup(id);
      if (cell) {
        const val = cell.computedValue;
        done(typeof val === 'number' ? val : parseFloat(val as string) || val);
      } else {
        done(0);
      }
    });

    // Called when parser encounters a range like A1:B3
    this.parser.on('callRangeValue', (startCoord: any, endCoord: any, done: (values: any[][]) => void) => {
      const values: any[][] = [];
      for (let r = startCoord.row.index; r <= endCoord.row.index; r++) {
        const row: any[] = [];
        for (let c = startCoord.column.index; c <= endCoord.column.index; c++) {
          const col = String.fromCharCode(65 + c);
          const id = `${col}${r + 1}`;
          const cell = this.lookup(id);
          if (cell) {
            const val = cell.computedValue;
            row.push(typeof val === 'number' ? val : parseFloat(val as string) || 0);
          } else {
            row.push(0);
          }
        }
        values.push(row);
      }
      done(values);
    });
  }

  evaluate(formula: string): { result: any; error: string | null } {
    if (!this.parser) {
      return { result: '#LOADING', error: 'Parser not initialized' };
    }
    // Remove leading '=' if present
    const expression = formula.startsWith('=') ? formula.slice(1) : formula;
    const { result, error } = this.parser.parse(expression);
    return {
      result: error ? `#${error}` : result,
      error: error || null,
    };
  }

  /** Evaluate and return display value */
  compute(formula: string): string | number {
    const { result, error } = this.evaluate(formula);
    if (error) return `#ERROR`;
    return result;
  }
}

/** Synchronous wrapper using a global singleton — create via createFormulaEngine */
let engineInstance: FormulaEngine | null = null;

export async function createFormulaEngine(lookup: CellLookup): Promise<FormulaEngine> {
  const engine = new FormulaEngine(lookup);
  await engine.init();
  engineInstance = engine;
  return engine;
}

export function getFormulaEngine(): FormulaEngine | null {
  return engineInstance;
}
