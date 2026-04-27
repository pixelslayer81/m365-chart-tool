import type { FC } from 'react';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { SEMANTIC } from '@tokens/colors.ts';

interface SvgFormulaBarProps {
  x: number;
  y: number;
  width: number;
  height?: number;
  cellId: string | null;
  formula: string;
}

export const SvgFormulaBar: FC<SvgFormulaBarProps> = ({
  x,
  y,
  width,
  height = 26,
  cellId,
  formula,
}) => (
  <g>
    {/* Background */}
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={SEMANTIC.formulaBarBg}
      stroke={SEMANTIC.cellBorder}
      strokeWidth={1}
    />
    {/* Cell reference label */}
    <rect
      x={x}
      y={y}
      width={50}
      height={height}
      fill={SEMANTIC.headerBg}
    />
    <text
      x={x + 25}
      y={y + height / 2}
      fontSize={FONT_SIZE.sm}
      fontWeight={FONT_WEIGHT.semibold}
      fontFamily={FONT_FAMILY.primary}
      fill={SEMANTIC.headerText}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {cellId || ''}
    </text>
    {/* "fx" label */}
    <text
      x={x + 62}
      y={y + height / 2}
      fontSize={FONT_SIZE.sm}
      fontWeight={FONT_WEIGHT.medium}
      fontFamily={FONT_FAMILY.primary}
      fill="#9E9E9E"
      textAnchor="middle"
      dominantBaseline="central"
      fontStyle="italic"
    >
      fx
    </text>
    {/* Divider */}
    <line
      x1={x + 74}
      y1={y + 4}
      x2={x + 74}
      y2={y + height - 4}
      stroke={SEMANTIC.cellBorder}
      strokeWidth={1}
    />
    {/* Formula text */}
    <text
      x={x + 82}
      y={y + height / 2}
      fontSize={FONT_SIZE.md}
      fontWeight={FONT_WEIGHT.regular}
      fontFamily={FONT_FAMILY.mono}
      fill={SEMANTIC.formulaBarText}
      textAnchor="start"
      dominantBaseline="central"
    >
      {formula}
    </text>
  </g>
);
