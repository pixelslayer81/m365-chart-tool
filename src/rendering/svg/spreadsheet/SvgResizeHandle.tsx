import type { FC } from 'react';

interface SvgResizeHandleProps {
  x: number;
  y: number;
  size?: number;
  orientation?: 'horizontal' | 'vertical';
}

/** Resize handle at column/row borders */
export const SvgResizeHandle: FC<SvgResizeHandleProps> = ({
  x,
  y,
  size = 6,
  orientation = 'horizontal',
}) => (
  <rect
    x={orientation === 'horizontal' ? x - size / 2 : x - size}
    y={orientation === 'horizontal' ? y - size : y - size / 2}
    width={orientation === 'horizontal' ? size : size * 2}
    height={orientation === 'horizontal' ? size * 2 : size}
    fill="transparent"
    style={{ cursor: orientation === 'horizontal' ? 'col-resize' : 'row-resize' }}
  />
);
