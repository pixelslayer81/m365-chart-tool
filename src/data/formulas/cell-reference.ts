/** Parse A1-style cell reference to {row, col} (1-based for hot-formula-parser) */
export function parseRef(ref: string): { row: number; col: number } {
  const match = ref.match(/^([A-Z]+)(\d+)$/);
  if (!match) throw new Error(`Invalid cell reference: ${ref}`);
  let col = 0;
  for (let i = 0; i < match[1].length; i++) {
    col = col * 26 + (match[1].charCodeAt(i) - 64);
  }
  return { row: parseInt(match[2], 10), col };
}

/** Convert row/col (1-based) to A1-style string */
export function toRef(row: number, col: number): string {
  let letter = '';
  let c = col;
  while (c > 0) {
    const rem = (c - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    c = Math.floor((c - 1) / 26);
  }
  return `${letter}${row}`;
}
