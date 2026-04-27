import { type FC, useMemo } from 'react';
import { pie as d3Pie, arc as d3Arc } from 'd3-shape';
import type { PieArcDatum } from 'd3-shape';
import { CHART_FILLS, SEMANTIC } from '@tokens/colors.ts';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { BORDER } from '@tokens/spacing.ts';
import { SvgLegend } from './SvgLegend.tsx';

interface DonutChartProps {
  labels: string[];
  values: number[];
  title?: string;
  centerLabel?: string;
  centerValue?: string;
  width?: number;
  height?: number;
  showLegend?: boolean;
  showValues?: boolean;
  borderColor?: string;
}

export const SvgDonutChart: FC<DonutChartProps> = ({
  labels,
  values,
  title,
  centerLabel,
  centerValue,
  width = 340,
  height = 340,
  showLegend = true,
  showValues = true,
  borderColor,
}) => {
  const legendHeight = showLegend ? 30 : 0;
  const titleHeight = title ? 32 : 0;
  const cx = width / 2;
  const cy = titleHeight + (height - titleHeight - legendHeight) / 2;
  const outerRadius = Math.min(width, height - titleHeight - legendHeight) / 2 - 20;
  const innerRadius = outerRadius * 0.6;

  const pieData = useMemo(() => {
    const generator = d3Pie<number>().sort(null).value((d) => d);
    return generator(values);
  }, [values]);

  const arcGenerator = d3Arc<PieArcDatum<number>>()
    .innerRadius(innerRadius)
    .outerRadius(outerRadius);

  const labelArc = d3Arc<PieArcDatum<number>>()
    .innerRadius((outerRadius + innerRadius) / 2)
    .outerRadius((outerRadius + innerRadius) / 2);

  const total = values.reduce((sum, v) => sum + v, 0);

  const sanitizeId = (s: string) => s.replace(/[^a-zA-Z0-9-_]/g, '-');

  return (
    <g id="Donut-Chart">
      <rect
        x={-3} y={-3} width={width + 6} height={height + 6}
        fill="none" stroke={borderColor ?? SEMANTIC.dashedBorder}
        strokeWidth={BORDER.dashedWidth} strokeDasharray={BORDER.dashedStroke}
        rx={BORDER.radius}
      />
      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" rx={BORDER.radius} />

      {title && (
        <text x={cx} y={22}
          fontSize={FONT_SIZE.lg} fontWeight={FONT_WEIGHT.semibold}
          fontFamily={FONT_FAMILY.primary} fill={borderColor ?? SEMANTIC.selectionIndicator}
          textAnchor="middle"
        >{title}</text>
      )}

      <g id="Slices" transform={`translate(${cx}, ${cy})`}>
        {pieData.map((d, i) => (
          <g key={i} id={`Slice-${sanitizeId(labels[i] ?? String(i))}`}>
            <path
              d={arcGenerator(d) || ''}
              fill={CHART_FILLS[i % CHART_FILLS.length]}
              stroke="#FFFFFF" strokeWidth={2}
            />
            {showValues && (
              <text
                x={labelArc.centroid(d)[0]} y={labelArc.centroid(d)[1]}
                fontSize={FONT_SIZE.xs} fontWeight={FONT_WEIGHT.semibold}
                fontFamily={FONT_FAMILY.primary} fill="#FFFFFF"
                textAnchor="middle" dominantBaseline="central"
              >
                {Math.round((d.data / total) * 100)}%
              </text>
            )}
          </g>
        ))}

        {/* Center text */}
        {centerValue && (
          <>
            <text x={0} y={-6}
              fontSize={FONT_SIZE.xxl} fontWeight={FONT_WEIGHT.bold}
              fontFamily={FONT_FAMILY.primary} fill={borderColor ?? SEMANTIC.selectionIndicator}
              textAnchor="middle" dominantBaseline="central"
            >{centerValue}</text>
            {centerLabel && (
              <text x={0} y={16}
                fontSize={FONT_SIZE.xs}
                fontFamily={FONT_FAMILY.primary} fill="#757575"
                textAnchor="middle" dominantBaseline="central"
              >{centerLabel}</text>
            )}
          </>
        )}
      </g>

      {showLegend && (
        <SvgLegend id="Legend" x={20} y={height - legendHeight + 8}
          items={labels.map((label, i) => ({
            label, color: CHART_FILLS[i % CHART_FILLS.length],
          }))}
        />
      )}
    </g>
  );
};
