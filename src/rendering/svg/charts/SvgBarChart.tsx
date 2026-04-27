import { type FC, useMemo, useEffect, useRef } from 'react';
import type * as d3 from 'd3-scale';
import { scaleBand, scaleLinear } from 'd3-scale';
import { CHART_FILLS, SEMANTIC } from '@tokens/colors.ts';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { CHART_DEFAULTS, BORDER } from '@tokens/spacing.ts';
import { SvgAxis } from './SvgAxis.tsx';
import { SvgGridLines } from './SvgGridLines.tsx';
import { SvgLegend } from './SvgLegend.tsx';

interface BarChartProps {
  categories: string[];
  series: { label: string; data: number[]; color?: string }[];
  title?: string;
  showTitle?: boolean;
  xLabel?: string;
  yLabel?: string;
  width?: number;
  height?: number;
  showLegend?: boolean;
  showGridLines?: boolean;
  showSecondaryGridLines?: boolean;
  showCategories?: boolean;
  showYLabels?: boolean;
  showValues?: boolean;
  gridLineColor?: string;
  gridLineStroke?: number;
  gridLineCount?: number;
  secondaryGridLineCount?: number;
  categorySize?: number;
  valueSize?: number;
  valueColor?: string;
  barStrokeColor?: string;
  barStrokeWidth?: number;
  barFillColor?: string;
  borderColor?: string;
  activeBarIndex?: number | null;
  interactiveMode?: boolean;
  onBarDragStart?: (dataIndex: number, e: React.MouseEvent) => void;
  onScaleReady?: (yScale: d3.ScaleLinear<number, number>, margin: { top: number; left: number }) => void;
}

export const SvgBarChart: FC<BarChartProps> = ({
  categories,
  series,
  title,
  showTitle = true,
  xLabel,
  yLabel,
  width = CHART_DEFAULTS.width,
  height = CHART_DEFAULTS.height,
  showLegend = true,
  showGridLines = true,
  showSecondaryGridLines = false,
  showCategories = true,
  showYLabels = true,
  showValues = false,
  gridLineColor,
  gridLineStroke,
  gridLineCount,
  secondaryGridLineCount,
  categorySize,
  valueSize,
  valueColor,
  barStrokeColor = 'none',
  barStrokeWidth = 0,
  barFillColor,
  borderColor,
  activeBarIndex,
  interactiveMode,
  onBarDragStart,
  onScaleReady,
}) => {
  const margin = CHART_DEFAULTS.margin;
  const legendHeight = showLegend ? 48 : 0;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom - legendHeight;

  // Lock the y-domain max when interactive mode is active so dragging one bar
  // doesn't rescale all the others.
  const lockedMaxRef = useRef<number | null>(null);
  useEffect(() => {
    if (interactiveMode) {
      if (lockedMaxRef.current === null) {
        const allValues = series.flatMap((s) => s.data);
        lockedMaxRef.current = Math.max(...allValues, 0) * 1.1;
      }
    } else {
      lockedMaxRef.current = null;
    }
  }, [interactiveMode]); // only react to mode toggle, not data changes

  // Use stable primitives as deps so label-only changes (e.g. title toggle) don't recompute scales
  const seriesData = series.map((s) => s.data);
  const seriesCount = series.length;

  const { xScale, yScale, groupScale } = useMemo(() => {
    const allValues = seriesData.flat();
    const dataMax = Math.max(...allValues, 0) * 1.1;
    const maxVal = lockedMaxRef.current ?? dataMax;

    const xScale = scaleBand()
      .domain(categories)
      .range([0, innerW])
      .padding(CHART_DEFAULTS.barGap);

    const groupScale = scaleBand()
      .domain(Array.from({ length: seriesCount }, (_, i) => String(i)))
      .range([0, xScale.bandwidth()])
      .padding(0.05);

    const yScale = scaleLinear()
      .domain([0, maxVal])
      .range([innerH, 0])
      .nice();

    return { xScale, yScale, groupScale };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, seriesCount, ...seriesData, innerW, innerH]);

  useEffect(() => {
    onScaleReady?.(yScale, margin);
  }, [yScale, margin, onScaleReady]);

  const yTicks = useMemo(() => {
    const count = gridLineCount ?? 5;
    const [dMin, dMax] = yScale.domain();
    return Array.from({ length: count }, (_, i) => {
      const raw = dMin + (dMax - dMin) * (i / (count - 1));
      return Math.round(raw * 100) / 100;
    });
  }, [yScale, gridLineCount]);

  const sanitizeId = (s: string) => s.replace(/[^a-zA-Z0-9-_]/g, '-');

  return (
    <g id="Bar-Chart">
      {/* Dashed border */}
      <rect
        x={-3}
        y={-3}
        width={width + 6}
        height={height + 6}
        fill="none"
        stroke={borderColor ?? SEMANTIC.dashedBorder}
        strokeWidth={BORDER.dashedWidth}
        strokeDasharray={BORDER.dashedStroke}
        rx={BORDER.radius}
      />

      {/* White background */}
      <rect x={0} y={0} width={width} height={height} fill="none" rx={BORDER.radius} />

      {/* Title */}
      {showTitle && title && (
        <text
          x={width / 2}
          y={22}
          fontSize={FONT_SIZE.lg}
          fontWeight={FONT_WEIGHT.semibold}
          fontFamily={FONT_FAMILY.primary}
          fill={borderColor ?? SEMANTIC.selectionIndicator}
          textAnchor="middle"
        >
          {title}
        </text>
      )}

      {/* Chart area */}
      <g id="Chart-Area" transform={`translate(${margin.left}, ${margin.top})`}>
        {/* Grid lines */}
        {showGridLines && (
          <SvgGridLines
            id="Grid-Lines"
            x={0}
            y={0}
            width={innerW}
            height={innerH}
            horizontalTicks={yTicks.map((t) => innerH - yScale(t))}
            verticalTicks={showSecondaryGridLines ? Array.from({ length: secondaryGridLineCount ?? 5 }, (_, i) => innerW * ((i + 1) / ((secondaryGridLineCount ?? 5) + 1))) : undefined}
            color={gridLineColor}
            strokeWidth={gridLineStroke}
          />
        )}

        {/* Bars */}
        {series.map((s, si) => (
          <g key={`series-${si}`} id={`Series-${sanitizeId(s.label)}`}>
            {s.data.map((val, ci) => {
              const barX = (xScale(categories[ci]) ?? 0) + (groupScale(String(si)) ?? 0);
              const barY = yScale(val);
              const barH = innerH - barY;
              const color = s.color || CHART_FILLS[si % CHART_FILLS.length];
              return (
                <g key={`bar-${si}-${ci}`}>
                  <rect
                    x={barX}
                    y={barY}
                    width={groupScale.bandwidth()}
                    height={Math.max(0, barH)}
                    fill={barFillColor || color}
                    stroke={barStrokeColor !== 'none' ? barStrokeColor : undefined}
                    strokeWidth={barStrokeWidth > 0 ? barStrokeWidth : undefined}
                  />
                  {interactiveMode && activeBarIndex === ci && (
                    <rect
                      x={barX - 2}
                      y={barY - 2}
                      width={groupScale.bandwidth() + 4}
                      height={Math.max(0, barH) + 4}
                      fill="none"
                      stroke="#0078D4"
                      strokeWidth={2}
                      rx={3}
                    />
                  )}
                  {showValues && (
                    <text
                      x={barX + groupScale.bandwidth() / 2}
                      y={barY - 4}
                      fontSize={FONT_SIZE.xs}
                      fontFamily={FONT_FAMILY.primary}
                      fill="#424242"
                      textAnchor="middle"
                    >
                      {val.toLocaleString()}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {/* Interactive hit targets — invisible rects on top of each bar for drag */}
        {interactiveMode && series.map((s, si) =>
          s.data.map((val, ci) => {
            const barX = (xScale(categories[ci]) ?? 0) + (groupScale(String(si)) ?? 0);
            const barY = yScale(val);
            return (
              <rect
                key={`hit-${si}-${ci}`}
                x={barX - 4}
                y={barY - 8}
                width={groupScale.bandwidth() + 8}
                height={16}
                fill="transparent"
                data-interactive="true"
                style={{ cursor: 'ns-resize' }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  onBarDragStart?.(ci, e);
                }}
              />
            );
          }),
        )}

        {/* X Axis */}
        <SvgAxis
          id="X-Axis"
          type="x"
          x={0}
          y={innerH}
          length={innerW}
          ticks={showCategories ? categories.map((cat) => ({
            value: cat,
            position: (xScale(cat) ?? 0) + xScale.bandwidth() / 2,
          })) : []}
          label={xLabel}
          fontSize={categorySize}
          color={valueColor}
        />

        {/* Y Axis */}
        <SvgAxis
          id="Y-Axis"
          type="y"
          x={0}
          y={innerH}
          length={innerH}
          ticks={showYLabels ? yTicks.map((t) => ({
            value: t >= 1000 ? `${t / 1000}k` : String(t),
            position: innerH - yScale(t),
          })) : []}
          fontSize={valueSize}
          color={valueColor}
          label={yLabel}
        />
      </g>

      {/* Legend */}
      {showLegend && (
        <SvgLegend
          id="Legend"
          x={margin.left}
          y={height - legendHeight + 18}
          items={series.map((s, i) => ({
            label: s.label,
            color: barFillColor || s.color || CHART_FILLS[i % CHART_FILLS.length],
            stroke: barStrokeColor !== 'none' ? barStrokeColor : undefined,
            strokeWidth: barStrokeWidth > 0 ? barStrokeWidth : undefined,
          }))}
        />
      )}
    </g>
  );
};
