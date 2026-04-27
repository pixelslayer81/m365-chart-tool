import type { FC } from 'react';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { SEMANTIC } from '@tokens/colors.ts';

interface SvgHeaderCellProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  isColumnHeader?: boolean;
}

export const SvgHeaderCell: FC<SvgHeaderCellProps> = ({
  x,
  y,
  width,
  height,
  label,
  isColumnHeader = true,
}) => (
  <g>
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={isColumnHeader ? SEMANTIC.headerBg : '#F0F0F0'}
    />
    <text
      x={x + width / 2}
      y={y + height / 2}
      fontSize={isColumnHeader ? FONT_SIZE.sm : FONT_SIZE.xs}
      fontWeight={FONT_WEIGHT.semibold}
      fontFamily={FONT_FAMILY.primary}
      fill={isColumnHeader ? SEMANTIC.headerText : '#616161'}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {label}
    </text>
  </g>
);
