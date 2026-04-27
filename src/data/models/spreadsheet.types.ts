export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  bgColor?: string;
  horizontalAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  numberFormat?: string;
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
}

export interface Cell {
  id: string;           // e.g. "A1"
  row: number;          // 0-based
  col: number;          // 0-based
  rawValue: string;     // What user typed (e.g. "=SUM(A1:A3)" or "100")
  computedValue: string | number; // Resolved value
  formula?: string;     // If starts with "=", the formula text
  style: CellStyle;
  isHeader?: boolean;
}

export interface ColumnDef {
  index: number;
  label: string;        // "A", "B", "C"...
  width: number;
  hasFilter?: boolean;
}

export interface RowDef {
  index: number;
  height: number;
}

export interface CellRange {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export interface SpreadsheetData {
  cells: Record<string, Cell>;    // keyed by cell id "A1", "B2", etc.
  columns: ColumnDef[];
  rows: RowDef[];
  selectedCell: string | null;
  selectedRange: CellRange | null;
  showFormulas: boolean;
  showFilters: boolean;
  showGridLines: boolean;
  title?: string;
}

export type CellUpdate = Partial<Pick<Cell, 'rawValue' | 'style'>>;
