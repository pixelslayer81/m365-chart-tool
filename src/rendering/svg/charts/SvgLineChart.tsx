import { type FC, useMemo, useEffect } from 'react';
import type * as d3 from 'd3-scale';
import { scaleLinear, scalePoint } from 'd3-scale';
import { line as d3Line } from 'd3-shape';
import { CHART_FILLS, SEMANTIC, GREEN } from '@tokens/colors.ts';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';
import { CHART_DEFAULTS, BORDER } from '@tokens/spacing.ts';
import { SvgAxis } from './SvgAxis.tsx';
import { SvgGridLines } from './SvgGridLines.tsx';
import type { MarkerShape } from '@data/models/builder.types.ts';

/* ── Marker renderer ──────────────────────────────── */

const MarkerDot: FC<{
  x: number;
  y: number;
  color: string;
  shape: MarkerShape;
  size?: number;
  filled?: boolean;
}> = ({ x, y, color, shape, size = 7, filled = true }) => {
  const fill = filled ? color : '#FFFFFF';
  const stroke = color;
  const sw = filled ? 0 : 2;
  switch (shape) {
    case 'square':
      return (
        <rect
          x={x - size}
          y={y - size}
          width={size * 2}
          height={size * 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          rx={1}
        />
      );
    case 'triangle':
      return (
        <polygon
          points={`${x},${y + size} ${x - size},${y - size} ${x + size},${y - size}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
    default:
      return (
        <circle
          cx={x}
          cy={y}
          r={size}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
        />
      );
  }
};

/* ── Legend with shaped markers ────────────────────── */

const ShapedLegend: FC<{
  x: number;
  y: number;
  items: { label: string; color: string; marker: MarkerShape }[];
  valueColor?: string;
}> = ({ x, y, items, valueColor }) => {
  const itemWidth = 200;
  return (
    <g>
      {items.map((item, i) => {
        const ix = x + i * itemWidth;
        return (
          <g key={i}>
            <MarkerDot
              x={ix + 10}
              y={y + 6}
              color={item.color}
              shape={item.marker}
              size={12}
            />
            <text
              x={ix + 28}
              y={y + 6}
              fontSize={FONT_SIZE.md}
              fontFamily={FONT_FAMILY.primary}
              fill={valueColor ?? '#616161'}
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

/* ── Sanitize labels for SVG ids ──────────────────── */

function sanitizeId(s: string): string {
  return s.replace(/[^a-zA-Z0-9-_]/g, '-');
}

/* ── Format Y values ──────────────────────────────── */

function formatYValue(v: number): string {
  if (Math.abs(v) >= 1000) return `${v / 1000}K`;
  return String(v);
}

/* ── Line Chart ───────────────────────────────────── */

interface LineChartProps {
  categories: string[];
  series: { label: string; data: number[]; color?: string; marker?: MarkerShape; filled?: boolean }[];
  title?: string;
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
  lineStroke?: number;
  bgColor?: string;
  gridLineColor?: string;
  gridLineStroke?: number;
  gridLineCount?: number;
  secondaryGridLineCount?: number;
  baseLineColor?: string;
  baseLineStroke?: number;
  bottomLineColor?: string;
  bottomLineStroke?: number;
  categorySize?: number;
  valueSize?: number;
  valueColor?: string;
  valueBold?: boolean;
  valueItalic?: boolean;
  markerSize?: number;
  borderColor?: string;
  interactiveMode?: boolean;
  onPointDragStart?: (seriesIndex: number, dataIndex: number, e: React.MouseEvent) => void;
  onScaleReady?: (yScale: d3.ScaleLinear<number, number>, margin: { top: number; left: number }) => void;
}

export const SvgLineChart: FC<LineChartProps> = ({
  categories,
  series,
  title,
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
  lineStroke,
  bgColor = '#FFFFFF',
  gridLineColor,
  gridLineStroke,
  gridLineCount,
  secondaryGridLineCount,
  baseLineColor,
  baseLineStroke,
  bottomLineColor,
  bottomLineStroke,
  categorySize,
  valueSize,
  valueColor,
  valueBold,
  valueItalic,
  markerSize: markerSizeProp,
  borderColor,
  interactiveMode,
  onPointDragStart,
  onScaleReady,
}) => {
  const hasMarkers = series.some((s) => (s as { marker?: string }).marker);

  // Symmetrical gaps: 80px left/right, 40px top, 75px bottom (from bottom guideline to border)
  const margin = hasMarkers
    ? { top: 40, right: 80, bottom: 175, left: 80 }
    : { top: title ? 40 : 20, right: 30, bottom: 50, left: 60 };
  const legendHeight = showLegend ? 40 : 0;
  const footerHeight = hasMarkers ? 20 : 0;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom - legendHeight - footerHeight;

  const finalLineStroke = lineStroke ?? (hasMarkers ? 3.5 : CHART_DEFAULTS.lineWidth);
  const markerSize = hasMarkers ? (markerSizeProp ?? 8) : CHART_DEFAULTS.dotRadius;

  const { xScale, yScale } = useMemo(() => {
    const allValues = series.flatMap((s) => s.data);
    const minVal = Math.min(...allValues, 0);
    const maxVal = Math.max(...allValues, 0);
    const padding = (maxVal - minVal) * 0.08;

    const xScale = scalePoint<string>()
      .domain(categories)
      .range([0, innerW])
      .padding(0.05);

    const yScale = scaleLinear()
      .domain([0, maxVal + padding])
      .range([innerH, 0])
      .nice();

    return { xScale, yScale };
  }, [categories, series, innerW, innerH]);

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

  const lineGenerator = d3Line<number>()
    .x((_, i) => xScale(categories[i]) ?? 0)
    .y((d) => yScale(Math.max(d, 0)));

  const axisColor = valueColor ?? GREEN[800];

  return (
    <g id="Line-Chart">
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

      {/* Background */}
      <rect x={0} y={0} width={width} height={height} fill={bgColor} rx={BORDER.radius} />

      {/* Title */}
      {title && (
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
        {/* Grid lines — span the plotting area only */}
        {showGridLines && (
          <SvgGridLines
            id="Grid-Lines"
            x={0}
            y={0}
            width={innerW}
            height={innerH}
            horizontalTicks={yTicks.map((t) => innerH - yScale(t))}
            verticalTicks={showSecondaryGridLines ? Array.from({ length: secondaryGridLineCount ?? 5 }, (_, i) => innerW * ((i + 1) / ((secondaryGridLineCount ?? 5) + 1))) : undefined}
            color={gridLineColor ?? GREEN[200]}
            opacity={hasMarkers ? 0.7 : 0.5}
            strokeWidth={gridLineStroke ?? 1}
          />
        )}

        {/* Base line (0 gridline) — configurable color/stroke */}
        <line
          x1={0}
          y1={innerH}
          x2={innerW}
          y2={innerH}
          stroke={baseLineColor ?? axisColor}
          strokeWidth={baseLineStroke ?? 1}
        />

        {/* X Axis — labels only, line rendered separately above */}
        <SvgAxis
          id="X-Axis"
          type="x"
          x={0}
          y={innerH}
          length={innerW}
          ticks={showCategories ? categories.map((cat) => ({
            value: cat,
            position: xScale(cat) ?? 0,
          })) : []}
          label={xLabel}
          color={axisColor}
          fontSize={categorySize ?? valueSize}
          fontWeight={valueBold ? 700 : undefined}
          fontStyle={valueItalic ? 'italic' : undefined}
          showLine={false}
          showTicks={!hasMarkers ? true : false}
        />

        {/* Y Axis — no line, no ticks in multi-series; just labels */}
        <SvgAxis
          id="Y-Axis"
          type="y"
          x={0}
          y={innerH}
          length={innerH}
          ticks={showYLabels ? yTicks.map((t) => ({
            value: formatYValue(t),
            position: innerH - yScale(t),
          })) : []}
          label={yLabel}
          color={axisColor}
          fontSize={valueSize}
          fontWeight={valueBold ? 700 : undefined}
          fontStyle={valueItalic ? 'italic' : undefined}
          showLine={!hasMarkers}
          showTicks={!hasMarkers}
        />
      </g>

      {/* Legend */}
      {showLegend && hasMarkers && (
        <g id="Legend">
          <ShapedLegend
            x={margin.left - 25}
            y={height - legendHeight - footerHeight - 90}
            items={series
              .filter((s) => (s as { visible?: boolean }).visible !== false)
              .map((s, i) => ({
                label: s.label,
                color: s.color || CHART_FILLS[i % CHART_FILLS.length],
                marker: ((s as { marker?: MarkerShape }).marker || 'circle'),
              }))}
            valueColor={axisColor}
          />
        </g>
      )}
      {showLegend && !hasMarkers && (
        <g id="Legend">
          {series.map((s, i) => {
            if ((s as { visible?: boolean }).visible === false) return null;
            const color = s.color || CHART_FILLS[i % CHART_FILLS.length];
            const ix = margin.left + i * 80;
            const iy = height - legendHeight + 10;
            return (
              <g key={i}>
                <rect x={ix} y={iy} width={10} height={10} fill={color} rx={2} />
                <text
                  x={ix + 14}
                  y={iy + 5}
                  fontSize={FONT_SIZE.xs}
                  fontFamily={FONT_FAMILY.primary}
                  fill="#616161"
                  dominantBaseline="central"
                >
                  {s.label}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Bottom border line — below category text */}
      {hasMarkers && (
        <line x1={margin.left} y1={height - 87} x2={margin.left + innerW} y2={height - 87} stroke={bottomLineColor ?? GREEN[800]} strokeWidth={bottomLineStroke ?? 1.5} />
      )}

      {/* Lines + markers — rendered after guides so chart sits on top */}
      <g id="Data" transform={`translate(${margin.left}, ${margin.top})`}>
        {series.map((s, si) => {
          if ((s as { visible?: boolean }).visible === false) return null;
          const color = s.color || CHART_FILLS[si % CHART_FILLS.length];
          const path = lineGenerator(s.data);
          const marker: MarkerShape = (s as { marker?: MarkerShape }).marker || 'circle';
          const seriesFilled = (s as { filled?: boolean }).filled !== false;
          const lastIdx = s.data.length - 1;
          return (
            <g key={`line-${si}`} id={`Series-${sanitizeId(s.label)}`}>
              <path
                d={path || ''}
                fill="none"
                stroke={color}
                strokeWidth={finalLineStroke}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Markers — only at first and last points when shaped (unless interactive) */}
              {s.data.map((val, ci) => {
                const cx = xScale(categories[ci]) ?? 0;
                const cy = yScale(Math.max(val, 0));

                if (hasMarkers) {
                  if (!interactiveMode && ci !== 0 && ci !== lastIdx) return null;
                  return (
                    <MarkerDot
                      key={`dot-${si}-${ci}`}
                      x={cx}
                      y={cy}
                      color={color}
                      shape={marker}
                      size={markerSize}
                      filled={seriesFilled}
                    />
                  );
                }

                return (
                  <g key={`dot-${si}-${ci}`}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={CHART_DEFAULTS.dotRadius}
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                    {showValues && (
                      <text
                        x={cx}
                        y={cy - 12}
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
              {/* Interactive hit targets — enlarged invisible circles for drag */}
              {interactiveMode && s.data.map((val, ci) => {
                const cx = xScale(categories[ci]) ?? 0;
                const cy = yScale(Math.max(val, 0));
                return (
                  <circle
                    key={`hit-${si}-${ci}`}
                    cx={cx}
                    cy={cy}
                    r={15}
                    fill="transparent"
                    data-interactive="true"
                    style={{ cursor: 'ns-resize' }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      onPointDragStart?.(si, ci, e);
                    }}
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    </g>
  );
};
