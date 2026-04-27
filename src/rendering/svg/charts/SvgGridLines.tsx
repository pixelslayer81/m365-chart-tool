import type { FC } from 'react';
import { CHART_DEFAULTS } from '@tokens/spacing.ts';

interface SvgGridLinesProps {
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  horizontalTicks: number[];
  verticalTicks?: number[];
  color?: string;
  opacity?: number;
  strokeWidth?: number;
}

export const SvgGridLines: FC<SvgGridLinesProps> = ({
  id,
  x,
  y,
  width,
  height,
  horizontalTicks,
  verticalTicks,
  color = '#E0E0E0',
  opacity = CHART_DEFAULTS.gridLineOpacity,
  strokeWidth = 1,
}) => (
  <g id={id} opacity={opacity}>
    {horizontalTicks.map((ty, i) => (
      <line
        key={`h-${i}`}
        x1={x}
        y1={y + height - ty}
        x2={x + width}
        y2={y + height - ty}
        stroke={color}
        strokeWidth={strokeWidth}
      />
    ))}
    {verticalTicks?.map((tx, i) => (
      <line
        key={`v-${i}`}
        x1={x + tx}
        y1={y}
        x2={x + tx}
        y2={y + height}
        stroke={color}
        strokeWidth={strokeWidth}
      />
    ))}
  </g>
);
