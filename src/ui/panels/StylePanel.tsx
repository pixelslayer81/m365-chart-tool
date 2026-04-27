import type { FC } from 'react';
import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';
import { ToggleSwitch } from '@ui/components/ToggleSwitch.tsx';
import { ColorSwatch } from '@ui/components/ColorSwatch.tsx';
import { GREEN } from '@tokens/colors.ts';
import styles from './StylePanel.module.css';

const GREEN_SWATCHES = [
  GREEN[50], GREEN[100], GREEN[200], GREEN[300], GREEN[400],
  GREEN[500], GREEN[600], GREEN[700], GREEN[800], GREEN[900],
  '#FFFFFF', '#F5F5F5', '#E0E0E0', '#9E9E9E', '#212121',
];

export const StylePanel: FC = () => {
  const {
    selectedCell,
    cells,
    setCellStyle,
    showGridLines,
    showFilters,
    toggleGridLines,
    toggleFilters,
  } = useSpreadsheetStore();

  const cell = selectedCell ? cells[selectedCell] : null;

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Style</h3>

      {/* Global toggles */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Display</h4>
        <div className={styles.toggles}>
          <ToggleSwitch checked={showGridLines} onChange={toggleGridLines} label="Grid Lines" />
          <ToggleSwitch checked={showFilters} onChange={toggleFilters} label="Filter Icons" />
        </div>
      </div>

      {/* Cell-specific styling */}
      {cell && (
        <>
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Text ({selectedCell})</h4>
            <div className={styles.textControls}>
              <button
                className={`${styles.styleBtn} ${cell.style.bold ? styles.active : ''}`}
                onClick={() => setCellStyle(selectedCell!, { bold: !cell.style.bold })}
              >
                B
              </button>
              <button
                className={`${styles.styleBtn} ${cell.style.italic ? styles.active : ''}`}
                onClick={() => setCellStyle(selectedCell!, { italic: !cell.style.italic })}
                style={{ fontStyle: 'italic' }}
              >
                I
              </button>
              <button
                className={`${styles.styleBtn} ${cell.style.underline ? styles.active : ''}`}
                onClick={() => setCellStyle(selectedCell!, { underline: !cell.style.underline })}
                style={{ textDecoration: 'underline' }}
              >
                U
              </button>
            </div>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Background Color</h4>
            <div className={styles.swatchGrid}>
              {GREEN_SWATCHES.map((color) => (
                <ColorSwatch
                  key={color}
                  color={color}
                  selected={cell.style.bgColor === color}
                  onClick={(c) => setCellStyle(selectedCell!, { bgColor: c })}
                  size={20}
                />
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Text Color</h4>
            <div className={styles.swatchGrid}>
              {GREEN_SWATCHES.map((color) => (
                <ColorSwatch
                  key={color}
                  color={color}
                  selected={cell.style.textColor === color}
                  onClick={(c) => setCellStyle(selectedCell!, { textColor: c })}
                  size={20}
                />
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Alignment</h4>
            <div className={styles.textControls}>
              {(['left', 'center', 'right'] as const).map((align) => (
                <button
                  key={align}
                  className={`${styles.styleBtn} ${cell.style.horizontalAlign === align ? styles.active : ''}`}
                  onClick={() => setCellStyle(selectedCell!, { horizontalAlign: align })}
                >
                  {align === 'left' ? '\u2190' : align === 'center' ? '\u2194' : '\u2192'}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {!cell && (
        <p className={styles.hint}>Select a cell to edit its style</p>
      )}
    </div>
  );
};
