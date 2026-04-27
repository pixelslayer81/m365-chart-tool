import type { FC, ReactNode } from 'react';

interface SvgGroupProps {
  x?: number;
  y?: number;
  children: ReactNode;
  opacity?: number;
  className?: string;
}

export const SvgGroup: FC<SvgGroupProps> = ({
  x = 0,
  y = 0,
  children,
  opacity = 1,
  className,
}) => (
  <g
    transform={`translate(${x}, ${y})`}
    opacity={opacity}
    className={className}
  >
    {children}
  </g>
);
