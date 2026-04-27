import type { FC } from 'react';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';

interface SvgTextProps {
  x: number;
  y: number;
  text: string;
  fontSize?: number;
  fontWeight?: number;
  fontFamily?: string;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  baseline?: 'auto' | 'middle' | 'hanging' | 'central';
  italic?: boolean;
  underline?: boolean;
  maxWidth?: number;
}

export const SvgText: FC<SvgTextProps> = ({
  x,
  y,
  text,
  fontSize = FONT_SIZE.md,
  fontWeight = FONT_WEIGHT.regular,
  fontFamily = FONT_FAMILY.primary,
  fill = '#212121',
  anchor = 'start',
  baseline = 'middle',
  italic = false,
  underline = false,
  maxWidth,
}) => (
  <text
    x={x}
    y={y}
    fontSize={fontSize}
    fontWeight={fontWeight}
    fontFamily={fontFamily}
    fill={fill}
    textAnchor={anchor}
    dominantBaseline={baseline}
    fontStyle={italic ? 'italic' : 'normal'}
    textDecoration={underline ? 'underline' : 'none'}
    clipPath={maxWidth ? `inset(0 0 0 0)` : undefined}
  >
    {text}
  </text>
);
