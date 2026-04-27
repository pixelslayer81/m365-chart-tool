import { type FC, useState, useCallback, useEffect, useRef } from 'react';
import styles from './CellEditor.module.css';

interface CellEditorProps {
  cellId: string;
  value: string;
  onSubmit: (cellId: string, value: string) => void;
  onCancel: () => void;
}

export const CellEditor: FC<CellEditorProps> = ({ cellId, value, onSubmit, onCancel }) => {
  const [text, setText] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(value);
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [value, cellId]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        onSubmit(cellId, text);
      } else if (e.key === 'Escape') {
        onCancel();
      }
    },
    [cellId, text, onSubmit, onCancel]
  );

  return (
    <input
      ref={inputRef}
      className={styles.editor}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={() => onSubmit(cellId, text)}
    />
  );
};
