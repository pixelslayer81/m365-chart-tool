import type { FC, ChangeEvent } from 'react';
import styles from './NumberInput.module.css';

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  min?: number;
  max?: number;
  step?: number;
}

export const NumberInput: FC<NumberInputProps> = ({ value, onChange, label, min, max, step = 1 }) => (
  <div className={styles.wrapper}>
    {label && <label className={styles.label}>{label}</label>}
    <input
      type="number"
      className={styles.input}
      value={value}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      step={step}
    />
  </div>
);
