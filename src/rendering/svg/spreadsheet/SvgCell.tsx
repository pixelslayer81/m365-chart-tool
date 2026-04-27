import { type FC, useState, useCallback } from 'react';
import type { Cell, CellStyle } from '@data/models/spreadsheet.types.ts';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { SEMANTIC } from '@tokens/colors.ts';
import { CELL_DEFAULTS } from '@tokens/spacing.ts';
import { formatCurrency } from '@utils/format-currency.ts';
import { formatNumber } from '@utils/format-number.ts';

interface SvgCellProps {
  cell: Cell;
  x: number;
  y: number;
  width: number;
  height: number;
  isSelected?: boolean;
  showFormula?: boolean;
  onClick?: (cellId: string) => void;
}

function getTextAnchor(align?: string): 'start' | 'middle' | 'end' {
  switch (align) {
    case 'center': return 'middle';
    case 'right': return 'end';
    default: return 'start';
  }
}

function getTextX(x: number, width: number, align?: string): number {
  const pad = CELL_DEFAULTS.padding;
  switch (align) {
    case 'center': return x + width / 2;
    case 'right': return x + width - pad;
    default: return x + pad;
  }
}

function formatDisplayValue(value: string | number, style: CellStyle): string {
  if (typeof value === 'number') {
    if (style.numberFormat?.includes('$')) {
      return formatCurrency(value);
    }
    if (style.numberFormat?.includes('%')) {
      return `${formatNumber(value, 1)}%`;
    }
    return formatNumber(value);
  }
  return String(value);
}

export const SvgCell: FC<SvgCellProps> = ({
  cell,
  x,
  y,
  width,
  height,
  isSelected = false,
  showFormula = false,
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const style = cell.style;
  const bgColor = style.bgColor || SEMANTIC.cellBg;
  const textColor = style.textColor || SEMANTIC.cellText;
  const displayValue = showFormula && cell.formula
    ? cell.formula
    : formatDisplayValue(cell.computedValue, style);

  const handleClick = useCallback(() => {
    onClick?.(cell.id);
  }, [onClick, cell.id]);

  return (
    <g>
      {/* Cell background */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={hovered && !isSelected ? SEMANTIC.hoverBg : bgColor}
        stroke={isSelected ? SEMANTIC.selectionIndicator : SEMANTIC.cellBorder}
        strokeWidth={isSelected ? 2 : 0.5}
        onClick={handleClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ cursor: 'cell' }}
      />
      {/* Cell text */}
      <text
        x={getTextX(x, width, style.horizontalAlign)}
        y={y + height / 2}
        fontSize={style.fontSize || FONT_SIZE.md}
        fontWeight={style.bold ? FONT_WEIGHT.bold : FONT_WEIGHT.regular}
        fontFamily={style.fontFamily || FONT_FAMILY.primary}
        fill={textColor}
        textAnchor={getTextAnchor(style.horizontalAlign)}
        dominantBaseline="central"
        fontStyle={style.italic ? 'italic' : 'normal'}
        textDecoration={style.underline ? 'underline' : 'none'}
        pointerEvents="none"
      >
        {displayValue}
      </text>
    </g>
  );
};
