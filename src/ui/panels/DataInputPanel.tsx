import { type FC, useCallback, useState } from 'react';
import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';
import { CellEditor } from '@ui/components/CellEditor.tsx';
import styles from './DataInputPanel.module.css';

export const DataInputPanel: FC = () => {
  const { cells, columns, rows, selectedCell, setSelectedCell, setCellValue } = useSpreadsheetStore();
  const [editingCell, setEditingCell] = useState<string | null>(null);

  const handleCellClick = useCallback(
    (id: string) => {
      setSelectedCell(id);
      setEditingCell(id);
    },
    [setSelectedCell]
  );

  const handleSubmit = useCallback(
    (id: string, value: string) => {
      setCellValue(id, value);
      setEditingCell(null);
    },
    [setCellValue]
  );

  const handleCancel = useCallback(() => {
    setEditingCell(null);
  }, []);

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Data</h3>
      <div className={styles.gridWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.cornerCell}></th>
              {columns.map((col) => (
                <th key={col.label} className={styles.headerCell}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                <td className={styles.rowNum}>{ri + 1}</td>
                {columns.map((col) => {
                  const id = `${col.label}${ri + 1}`;
                  const cell = cells[id];
                  const isSelected = selectedCell === id;
                  const isEditing = editingCell === id;

                  return (
                    <td
                      key={id}
                      className={`${styles.cell} ${isSelected ? styles.selected : ''}`}
                      onClick={() => handleCellClick(id)}
                    >
                      {isEditing ? (
                        <CellEditor
                          cellId={id}
                          value={cell?.rawValue ?? ''}
                          onSubmit={handleSubmit}
                          onCancel={handleCancel}
                        />
                      ) : (
                        <span className={styles.cellValue}>
                          {cell
                            ? typeof cell.computedValue === 'number'
                              ? cell.computedValue.toLocaleString()
                              : String(cell.computedValue)
                            : ''}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
