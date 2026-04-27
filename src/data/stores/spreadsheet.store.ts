import { create } from 'zustand';
import type { Cell, CellStyle, CellRange, ColumnDef, RowDef, SpreadsheetData } from '@data/models/spreadsheet.types.ts';
import { cellId, colIndexToLetter } from '@utils/cell-address.ts';

const DEFAULT_COLS = 8;
const DEFAULT_ROWS = 10;

function createDefaultColumns(count: number): ColumnDef[] {
  return Array.from({ length: count }, (_, i) => ({
    index: i,
    label: colIndexToLetter(i),
    width: 100,
    hasFilter: false,
  }));
}

function createDefaultRows(count: number): RowDef[] {
  return Array.from({ length: count }, (_, i) => ({
    index: i,
    height: 28,
  }));
}

interface SpreadsheetActions {
  setCellValue: (id: string, rawValue: string) => void;
  setCellStyle: (id: string, style: Partial<CellStyle>) => void;
  setCellComputed: (id: string, computedValue: string | number) => void;
  setSelectedCell: (id: string | null) => void;
  setSelectedRange: (range: CellRange | null) => void;
  toggleFormulas: () => void;
  toggleFilters: () => void;
  toggleGridLines: () => void;
  setColumnWidth: (index: number, width: number) => void;
  setRowHeight: (index: number, height: number) => void;
  setTitle: (title: string) => void;
  loadData: (cells: Record<string, Cell>, columns?: ColumnDef[], rows?: RowDef[]) => void;
  // Undo/redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

type SpreadsheetStore = SpreadsheetData & SpreadsheetActions & {
  _history: SpreadsheetData[];
  _future: SpreadsheetData[];
};

function getSnapshot(state: SpreadsheetStore): SpreadsheetData {
  return {
    cells: { ...state.cells },
    columns: [...state.columns],
    rows: [...state.rows],
    selectedCell: state.selectedCell,
    selectedRange: state.selectedRange,
    showFormulas: state.showFormulas,
    showFilters: state.showFilters,
    showGridLines: state.showGridLines,
    title: state.title,
  };
}

export const useSpreadsheetStore = create<SpreadsheetStore>((set, get) => ({
  cells: {},
  columns: createDefaultColumns(DEFAULT_COLS),
  rows: createDefaultRows(DEFAULT_ROWS),
  selectedCell: null,
  selectedRange: null,
  showFormulas: false,
  showFilters: true,
  showGridLines: true,
  title: 'Spreadsheet',
  _history: [],
  _future: [],

  setCellValue: (id, rawValue) => {
    const state = get();
    const snapshot = getSnapshot(state);
    const existing = state.cells[id];
    const parsed = parseCellId_internal(id);
    const cell: Cell = existing
      ? { ...existing, rawValue, formula: rawValue.startsWith('=') ? rawValue : undefined, computedValue: rawValue }
      : {
          id,
          row: parsed.row,
          col: parsed.col,
          rawValue,
          computedValue: rawValue,
          formula: rawValue.startsWith('=') ? rawValue : undefined,
          style: {},
        };
    set({
      cells: { ...state.cells, [id]: cell },
      _history: [...state._history, snapshot],
      _future: [],
    });
  },

  setCellStyle: (id, style) => {
    const state = get();
    const existing = state.cells[id];
    if (!existing) return;
    set({
      cells: {
        ...state.cells,
        [id]: { ...existing, style: { ...existing.style, ...style } },
      },
    });
  },

  setCellComputed: (id, computedValue) => {
    const state = get();
    const existing = state.cells[id];
    if (!existing) return;
    set({
      cells: {
        ...state.cells,
        [id]: { ...existing, computedValue },
      },
    });
  },

  setSelectedCell: (id) => set({ selectedCell: id }),
  setSelectedRange: (range) => set({ selectedRange: range }),
  toggleFormulas: () => set((s) => ({ showFormulas: !s.showFormulas })),
  toggleFilters: () => set((s) => ({ showFilters: !s.showFilters })),
  toggleGridLines: () => set((s) => ({ showGridLines: !s.showGridLines })),

  setColumnWidth: (index, width) => set((s) => ({
    columns: s.columns.map((c) => (c.index === index ? { ...c, width } : c)),
  })),

  setRowHeight: (index, height) => set((s) => ({
    rows: s.rows.map((r) => (r.index === index ? { ...r, height } : r)),
  })),

  setTitle: (title) => set({ title }),

  loadData: (cells, columns, rows) => set({
    cells,
    columns: columns || get().columns,
    rows: rows || get().rows,
    _history: [],
    _future: [],
  }),

  undo: () => {
    const state = get();
    if (state._history.length === 0) return;
    const previous = state._history[state._history.length - 1];
    const snapshot = getSnapshot(state);
    set({
      ...previous,
      _history: state._history.slice(0, -1),
      _future: [snapshot, ...state._future],
    });
  },

  redo: () => {
    const state = get();
    if (state._future.length === 0) return;
    const next = state._future[0];
    const snapshot = getSnapshot(state);
    set({
      ...next,
      _history: [...state._history, snapshot],
      _future: state._future.slice(1),
    });
  },

  canUndo: () => get()._history.length > 0,
  canRedo: () => get()._future.length > 0,
}));

// Internal helper (avoiding circular import)
function parseCellId_internal(id: string): { row: number; col: number } {
  const match = id.match(/^([A-Z]+)(\d+)$/);
  if (!match) return { row: 0, col: 0 };
  let col = 0;
  for (let i = 0; i < match[1].length; i++) {
    col = col * 26 + (match[1].charCodeAt(i) - 64);
  }
  return { col: col - 1, row: parseInt(match[2], 10) - 1 };
}
