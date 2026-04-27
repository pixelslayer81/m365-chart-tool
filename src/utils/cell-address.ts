/** Convert column index (0-based) to letter ("A", "B", ... "Z", "AA") */
export function colIndexToLetter(index: number): string {
  let result = '';
  let n = index;
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

/** Convert column letter to 0-based index */
export function letterToColIndex(letter: string): number {
  let result = 0;
  for (let i = 0; i < letter.length; i++) {
    result = result * 26 + (letter.charCodeAt(i) - 64);
  }
  return result - 1;
}

/** Create cell id from row/col (0-based) → "A1" */
export function cellId(row: number, col: number): string {
  return `${colIndexToLetter(col)}${row + 1}`;
}

/** Parse cell id "A1" → { row: 0, col: 0 } */
export function parseCellId(id: string): { row: number; col: number } {
  const match = id.match(/^([A-Z]+)(\d+)$/);
  if (!match) throw new Error(`Invalid cell id: ${id}`);
  return {
    col: letterToColIndex(match[1]),
    row: parseInt(match[2], 10) - 1,
  };
}

/** Parse range "A1:B3" → { startRow, startCol, endRow, endCol } */
export function parseRange(range: string): {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
} {
  const [startId, endId] = range.split(':');
  const start = parseCellId(startId);
  const end = parseCellId(endId);
  return {
    startRow: start.row,
    startCol: start.col,
    endRow: end.row,
    endCol: end.col,
  };
}

/** Get all cell IDs in a range */
export function getCellIdsInRange(range: string): string[] {
  const { startRow, startCol, endRow, endCol } = parseRange(range);
  const ids: string[] = [];
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      ids.push(cellId(r, c));
    }
  }
  return ids;
}
