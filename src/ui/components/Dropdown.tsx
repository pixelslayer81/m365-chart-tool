import type { FC, ChangeEvent } from 'react';
import styles from './Dropdown.module.css';

interface DropdownProps {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  variant?: 'default' | 'dark';
}

export const Dropdown: FC<DropdownProps> = ({ value, options, onChange, label, disabled, variant = 'default' }) => (
  <div className={styles.wrapper}>
    {label && <label className={styles.label}>{label}</label>}
    <select
      className={variant === 'dark' ? `${styles.select} ${styles.selectDark}` : styles.select}
      value={value}
      onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
      disabled={disabled}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);
