import type { FC } from 'react';
import { SEMANTIC } from '@tokens/colors.ts';

interface SvgSelectionIndicatorProps {
  x: number;
  y: number;
  size?: number;
  color?: string;
}

/** Dark green triangle in the bottom-right corner of a selected cell */
export const SvgSelectionIndicator: FC<SvgSelectionIndicatorProps> = ({
  x,
  y,
  size = 8,
  color = SEMANTIC.selectionIndicator,
}) => (
  <polygon
    points={`${x},${y - size} ${x},${y} ${x - size},${y}`}
    fill={color}
  />
);
