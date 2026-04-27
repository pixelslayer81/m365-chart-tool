import type { FC } from 'react';
import styles from './ColorSwatch.module.css';

interface ColorSwatchProps {
  color: string;
  selected?: boolean;
  onClick: (color: string) => void;
  size?: number;
}

export const ColorSwatch: FC<ColorSwatchProps> = ({ color, selected, onClick, size = 24 }) => (
  <button
    className={`${styles.swatch} ${selected ? styles.selected : ''}`}
    style={{ width: size, height: size, backgroundColor: color }}
    onClick={() => onClick(color)}
    title={color}
  />
);
