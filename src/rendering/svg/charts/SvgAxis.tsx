import type { FC } from 'react';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';

interface SvgAxisProps {
  id?: string;
  type: 'x' | 'y';
  x: number;
  y: number;
  length: number;
  ticks: { value: number | string; position: number }[];
  label?: string;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  fontStyle?: string;
  showLine?: boolean;
  showTicks?: boolean;
}

export const SvgAxis: FC<SvgAxisProps> = ({
  id,
  type,
  x,
  y,
  length,
  ticks,
  label,
  color = '#616161',
  fontSize,
  fontWeight,
  fontStyle,
  showLine = true,
  showTicks = true,
}) => {
  const isX = type === 'x';

  return (
    <g id={id}>
      {/* Axis line */}
      {showLine && (
        <line
          x1={x}
          y1={y}
          x2={isX ? x + length : x}
          y2={isX ? y : y - length}
          stroke={color}
          strokeWidth={1}
        />
      )}

      {/* Tick marks and labels */}
      {ticks.map((tick, i) => {
        const tx = isX ? x + tick.position : x;
        const ty = isX ? y : y - tick.position;
        return (
          <g key={i}>
            {showTicks && (
              <line
                x1={tx}
                y1={ty}
                x2={isX ? tx : tx - 4}
                y2={isX ? ty + 4 : ty}
                stroke={color}
                strokeWidth={1}
              />
            )}
            <text
              x={isX ? tx : tx - 8}
              y={isX ? ty + 40 : ty}
              fontSize={fontSize ?? FONT_SIZE.xs}
              fontWeight={fontWeight}
              fontStyle={fontStyle}
              fontFamily={FONT_FAMILY.primary}
              fill={color}
              textAnchor={isX ? 'middle' : 'end'}
              dominantBaseline={isX ? 'auto' : 'central'}
            >
              {tick.value}
            </text>
          </g>
        );
      })}

      {/* Axis label */}
      {label && (
        <text
          x={isX ? x + length / 2 : x - 45}
          y={isX ? y + 38 : y - length / 2}
          fontSize={FONT_SIZE.sm}
          fontWeight={FONT_WEIGHT.medium}
          fontFamily={FONT_FAMILY.primary}
          fill={color}
          textAnchor="middle"
          dominantBaseline="auto"
          transform={isX ? undefined : `rotate(-90, ${x - 45}, ${y - length / 2})`}
        >
          {label}
        </text>
      )}
    </g>
  );
};
