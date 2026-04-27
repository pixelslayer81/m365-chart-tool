import { type FC, useState, useCallback } from 'react';
import styles from './FormulaBar.module.css';

interface FormulaBarProps {
  cellId: string | null;
  value: string;
  onSubmit: (value: string) => void;
}

export const FormulaBar: FC<FormulaBarProps> = ({ cellId, value, onSubmit }) => {
  const [text, setText] = useState(value);

  useCallback(() => {
    setText(value);
  }, [value]);

  // Sync external value changes
  if (text !== value && document.activeElement?.getAttribute('data-formula-bar') !== 'true') {
    setText(value);
  }

  return (
    <div className={styles.bar}>
      <span className={styles.cellRef}>{cellId || ''}</span>
      <span className={styles.fx}>fx</span>
      <input
        data-formula-bar="true"
        className={styles.input}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSubmit(text);
        }}
        onBlur={() => onSubmit(text)}
        placeholder="Enter value or formula..."
      />
    </div>
  );
};
