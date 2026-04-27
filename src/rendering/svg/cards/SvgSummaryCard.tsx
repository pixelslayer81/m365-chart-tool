import type { FC } from 'react';
import type { SummaryCardConfig } from '@data/models/summary-card.types.ts';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { SEMANTIC } from '@tokens/colors.ts';
import { BORDER } from '@tokens/spacing.ts';

interface SvgSummaryCardProps {
  config: SummaryCardConfig;
}

export const SvgSummaryCard: FC<SvgSummaryCardProps> = ({ config }) => {
  const {
    title,
    formattedValue,
    prefix = '',
    suffix = '',
    trend,
    trendValue,
    accentColor = SEMANTIC.summaryCardAccent,
    x,
    y,
    width = 160,
    height = 100,
  } = config;

  const displayValue = `${prefix}${formattedValue ?? ''}${suffix}`;

  const trendArrow = trend === 'up' ? '\u25B2' : trend === 'down' ? '\u25BC' : '';
  const trendColor = trend === 'up' ? '#2E7D32' : trend === 'down' ? '#C62828' : '#757575';

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Dashed border */}
      <rect
        x={-3}
        y={-3}
        width={width + 6}
        height={height + 6}
        fill="none"
        stroke={SEMANTIC.dashedBorder}
        strokeWidth={BORDER.dashedWidth}
        strokeDasharray={BORDER.dashedStroke}
        rx={BORDER.radius}
      />
      {/* Card background */}
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={SEMANTIC.summaryCardBg}
        rx={BORDER.radius}
        filter="url(#shadow-sm)"
      />
      {/* Accent left bar */}
      <rect
        x={0}
        y={0}
        width={4}
        height={height}
        fill={accentColor}
        rx={2}
      />
      {/* Title */}
      <text
        x={16}
        y={24}
        fontSize={FONT_SIZE.xs}
        fontWeight={FONT_WEIGHT.medium}
        fontFamily={FONT_FAMILY.primary}
        fill="#757575"
      >
        {title}
      </text>
      {/* Value */}
      <text
        x={16}
        y={56}
        fontSize={FONT_SIZE.xxxl}
        fontWeight={FONT_WEIGHT.bold}
        fontFamily={FONT_FAMILY.primary}
        fill={SEMANTIC.selectionIndicator}
      >
        {displayValue}
      </text>
      {/* Trend */}
      {trendValue && (
        <text
          x={16}
          y={80}
          fontSize={FONT_SIZE.xs}
          fontWeight={FONT_WEIGHT.medium}
          fontFamily={FONT_FAMILY.primary}
          fill={trendColor}
        >
          {trendArrow} {trendValue}
        </text>
      )}
    </g>
  );
};
