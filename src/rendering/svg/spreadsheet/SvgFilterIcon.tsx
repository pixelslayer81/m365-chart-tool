import type { FC } from 'react';
import { SEMANTIC } from '@tokens/colors.ts';

interface SvgFilterIconProps {
  x: number;
  y: number;
  size?: number;
  color?: string;
}

/** Dropdown arrow filter icon for header cells */
export const SvgFilterIcon: FC<SvgFilterIconProps> = ({
  x,
  y,
  size = 8,
  color = SEMANTIC.filterIcon,
}) => (
  <polygon
    points={`${x - size / 2},${y - size / 3} ${x + size / 2},${y - size / 3} ${x},${y + size / 3}`}
    fill={color}
    opacity={0.8}
  />
);
