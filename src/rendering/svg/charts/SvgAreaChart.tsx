import { type FC, useMemo } from 'react';
import { scaleLinear, scalePoint } from 'd3-scale';
import { line as d3Line, area as d3Area } from 'd3-shape';
import { CHART_FILLS, SEMANTIC } from '@tokens/colors.ts';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { CHART_DEFAULTS, BORDER } from '@tokens/spacing.ts';
import { SvgAxis } from './SvgAxis.tsx';
import { SvgGridLines } from './SvgGridLines.tsx';
import { SvgLegend } from './SvgLegend.tsx';

interface AreaChartProps {
  categories: string[];
  series: { label: string; data: number[]; color?: string }[];
  title?: string;
  xLabel?: string;
  yLabel?: string;
  width?: number;
  height?: number;
  showLegend?: boolean;
  showGridLines?: boolean;
  borderColor?: string;
}

export const SvgAreaChart: FC<AreaChartProps> = ({
  categories,
  series,
  title,
  xLabel,
  yLabel,
  width = CHART_DEFAULTS.width,
  height = CHART_DEFAULTS.height,
  showLegend = true,
  showGridLines = true,
  borderColor,
}) => {
  const margin = CHART_DEFAULTS.margin;
  const legendHeight = showLegend ? 30 : 0;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom - legendHeight;

  const { xScale, yScale } = useMemo(() => {
    const allValues = series.flatMap((s) => s.data);
    const maxVal = Math.max(...allValues, 0) * 1.1;

    const xScale = scalePoint<string>()
      .domain(categories)
      .range([0, innerW])
      .padding(0.5);

    const yScale = scaleLinear()
      .domain([0, maxVal])
      .range([innerH, 0])
      .nice();

    return { xScale, yScale };
  }, [categories, series, innerW, innerH]);

  const yTicks = yScale.ticks(5);

  const sanitizeId = (s: string) => s.replace(/[^a-zA-Z0-9-_]/g, '-');

  return (
    <g id="Area-Chart">
      <rect x={-3} y={-3} width={width + 6} height={height + 6}
        fill="none" stroke={borderColor ?? SEMANTIC.dashedBorder}
        strokeWidth={BORDER.dashedWidth} strokeDasharray={BORDER.dashedStroke}
        rx={BORDER.radius}
      />
      <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" rx={BORDER.radius} />

      {title && (
        <text x={width / 2} y={22}
          fontSize={FONT_SIZE.lg} fontWeight={FONT_WEIGHT.semibold}
          fontFamily={FONT_FAMILY.primary} fill={borderColor ?? SEMANTIC.selectionIndicator}
          textAnchor="middle"
        >{title}</text>
      )}

      <g id="Chart-Area" transform={`translate(${margin.left}, ${margin.top})`}>
        {showGridLines && (
          <SvgGridLines id="Grid-Lines" x={0} y={0} width={innerW} height={innerH}
            horizontalTicks={yTicks.map((t) => innerH - yScale(t))}
          />
        )}

        {series.map((s, si) => {
          const color = s.color || CHART_FILLS[si % CHART_FILLS.length];
          const areaGenerator = d3Area<number>()
            .x((_, i) => xScale(categories[i]) ?? 0)
            .y0(innerH)
            .y1((d) => yScale(d));
          const lineGenerator = d3Line<number>()
            .x((_, i) => xScale(categories[i]) ?? 0)
            .y((d) => yScale(d));

          return (
            <g key={si} id={`Series-${sanitizeId(s.label)}`}>
              <path d={areaGenerator(s.data) || ''} fill={color} opacity={0.2} />
              <path d={lineGenerator(s.data) || ''} fill="none"
                stroke={color} strokeWidth={CHART_DEFAULTS.lineWidth}
                strokeLinejoin="round" strokeLinecap="round"
              />
              {s.data.map((val, ci) => (
                <circle key={ci}
                  cx={xScale(categories[ci]) ?? 0} cy={yScale(val)}
                  r={3} fill={color} stroke="#FFFFFF" strokeWidth={2}
                />
              ))}
            </g>
          );
        })}

        <SvgAxis id="X-Axis" type="x" x={0} y={innerH} length={innerW}
          ticks={categories.map((cat) => ({ value: cat, position: xScale(cat) ?? 0 }))}
          label={xLabel}
        />
        <SvgAxis id="Y-Axis" type="y" x={0} y={innerH} length={innerH}
          ticks={yTicks.map((t) => ({ value: t >= 1000 ? `${t/1000}k` : String(t), position: innerH - yScale(t) }))}
          label={yLabel}
        />
      </g>

      {showLegend && (
        <SvgLegend id="Legend" x={margin.left} y={height - legendHeight + 8}
          items={series.map((s, i) => ({ label: s.label, color: s.color || CHART_FILLS[i % CHART_FILLS.length] }))}
        />
      )}
    </g>
  );
};
