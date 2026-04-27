import type { FC, ReactNode, MouseEventHandler } from 'react';
import styles from './IconButton.module.css';

interface IconButtonProps {
  onClick: MouseEventHandler;
  title: string;
  disabled?: boolean;
  active?: boolean;
  size?: 'sm' | 'md';
  'aria-label'?: string;
  children: ReactNode;
}

export const IconButton: FC<IconButtonProps> = ({
  onClick,
  title,
  disabled,
  active,
  size = 'md',
  'aria-label': ariaLabel,
  children,
}) => (
  <button
    className={`${styles.btn} ${active ? styles.active : ''} ${size === 'sm' ? styles.sm : ''}`}
    onClick={onClick}
    title={title}
    disabled={disabled}
    aria-label={ariaLabel || title}
  >
    {children}
  </button>
);
