import { useCallback } from 'react';
import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';
import { cellId } from '@utils/cell-address.ts';

export function useSpreadsheet() {
  const store = useSpreadsheetStore();

  const getCellValue = useCallback(
    (id: string): string | number => {
      const cell = store.cells[id];
      return cell ? cell.computedValue : '';
    },
    [store.cells]
  );

  const getColumnValues = useCallback(
    (colLabel: string, startRow: number, endRow: number): (string | number)[] => {
      const values: (string | number)[] = [];
      for (let r = startRow; r <= endRow; r++) {
        values.push(getCellValue(`${colLabel}${r}`));
      }
      return values;
    },
    [getCellValue]
  );

  const navigateCell = useCallback(
    (direction: 'up' | 'down' | 'left' | 'right') => {
      if (!store.selectedCell) {
        store.setSelectedCell('A1');
        return;
      }
      const match = store.selectedCell.match(/^([A-Z]+)(\d+)$/);
      if (!match) return;
      const col = match[1].charCodeAt(0) - 65;
      const row = parseInt(match[2], 10) - 1;

      let newCol = col;
      let newRow = row;
      switch (direction) {
        case 'up': newRow = Math.max(0, row - 1); break;
        case 'down': newRow = Math.min(store.rows.length - 1, row + 1); break;
        case 'left': newCol = Math.max(0, col - 1); break;
        case 'right': newCol = Math.min(store.columns.length - 1, col + 1); break;
      }
      store.setSelectedCell(cellId(newRow, newCol));
    },
    [store]
  );

  return {
    ...store,
    getCellValue,
    getColumnValues,
    navigateCell,
  };
}
