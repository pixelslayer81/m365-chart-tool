import type { FC } from 'react';

interface SvgRectProps {
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  rx?: number;
  ry?: number;
  opacity?: number;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  cursor?: string;
}

export const SvgRect: FC<SvgRectProps> = ({
  x,
  y,
  width,
  height,
  fill = 'none',
  stroke = 'none',
  strokeWidth = 1,
  strokeDasharray,
  rx = 0,
  ry,
  opacity = 1,
  onClick,
  onMouseEnter,
  onMouseLeave,
  cursor,
}) => (
  <rect
    x={x}
    y={y}
    width={width}
    height={height}
    fill={fill}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeDasharray={strokeDasharray}
    rx={rx}
    ry={ry ?? rx}
    opacity={opacity}
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
    style={cursor ? { cursor } : undefined}
  />
);
