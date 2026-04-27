import type { FC } from 'react';
import { FONT_FAMILY, FONT_SIZE } from '@tokens/typography.ts';

interface LegendItem {
  label: string;
  color: string;
  stroke?: string;
  strokeWidth?: number;
}

interface SvgLegendProps {
  id?: string;
  x: number;
  y: number;
  items: LegendItem[];
  direction?: 'horizontal' | 'vertical';
}

export const SvgLegend: FC<SvgLegendProps> = ({
  id,
  x,
  y,
  items,
  direction = 'horizontal',
}) => {
  const itemWidth = 80;
  const itemHeight = 18;

  return (
    <g id={id}>
      {items.map((item, i) => {
        const ix = direction === 'horizontal' ? x + i * itemWidth : x;
        const iy = direction === 'horizontal' ? y : y + i * itemHeight;
        return (
          <g key={i}>
            <rect
              x={ix}
              y={iy}
              width={10}
              height={10}
              fill={item.color}
              rx={2}
              stroke={item.stroke}
              strokeWidth={item.strokeWidth}
            />
            <text
              x={ix + 14}
              y={iy + 5}
              fontSize={FONT_SIZE.xs}
              fontFamily={FONT_FAMILY.primary}
              fill="#616161"
              dominantBaseline="central"
            >
              {item.label}
            </text>
          </g>
        );
      })}
    </g>
  );
};
