import type { FC } from 'react';
import { SEMANTIC } from '@tokens/colors.ts';
import { BORDER } from '@tokens/spacing.ts';

interface SvgDashedBorderProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  dashArray?: string;
  strokeWidth?: number;
  radius?: number;
}

export const SvgDashedBorder: FC<SvgDashedBorderProps> = ({
  x,
  y,
  width,
  height,
  color = SEMANTIC.dashedBorder,
  dashArray = BORDER.dashedStroke,
  strokeWidth = BORDER.dashedWidth,
  radius = BORDER.radius,
}) => (
  <rect
    x={x}
    y={y}
    width={width}
    height={height}
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeDasharray={dashArray}
    rx={radius}
    ry={radius}
  />
);
