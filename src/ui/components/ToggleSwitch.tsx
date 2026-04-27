import { type FC, useCallback } from 'react';
import styles from './ToggleSwitch.module.css';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

export const ToggleSwitch: FC<ToggleSwitchProps> = ({ checked, onChange, label, disabled = false }) => {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (disabled) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onChange(!checked);
      }
    },
    [checked, onChange, disabled]
  );

  return (
    <label className={`${styles.wrapper} ${disabled ? styles.disabled : ''}`}>
      <span className={styles.label}>{label}</span>
      <div
        className={`${styles.track} ${checked ? styles.on : ''}`}
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && onChange(!checked)}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.thumb} />
      </div>
    </label>
  );
};
