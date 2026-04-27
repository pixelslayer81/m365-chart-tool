import { type FC, useCallback, useState, useRef, useEffect } from 'react';
import type { BuilderBoxConfig, BuilderFontFamily, BuilderTextAlign, BuilderTextBox, BuilderDecoBox, GraphSeries, FreeDrawElement, CircleAnchor } from '@data/models/builder.types.ts';
import type * as d3 from 'd3-scale';
import { useBuilderStore } from '@data/stores/builder.store.ts';
import { useUiStore } from '@data/stores/ui.store.ts';
import { SvgBarChart } from '@rendering/svg/charts/SvgBarChart.tsx';
import { SvgLineChart } from '@rendering/svg/charts/SvgLineChart.tsx';
import { SvgPieChart } from '@rendering/svg/charts/SvgPieChart.tsx';
import { SvgDonutChart } from '@rendering/svg/charts/SvgDonutChart.tsx';
import { SvgAreaChart } from '@rendering/svg/charts/SvgAreaChart.tsx';
import { SvgFreeDrawChart } from '@rendering/svg/charts/SvgFreeDrawChart.tsx';
import { FONT_FAMILY } from '@tokens/typography.ts';
import { GREEN } from '@tokens/colors.ts';

interface SvgBuilderBoxProps {
  config: BuilderBoxConfig;
  selected?: boolean;
}

const CLIP_ID = 'builder-box-clip';

const FONT_MAP: Record<BuilderFontFamily, string> = {
  segoe: "'Segoe UI', sans-serif",
  arial: "'Arial', 'Helvetica', sans-serif",
  georgia: "'Georgia', serif",
  cascadia: "'Cascadia Code', 'Consolas', monospace",
  times: "'Times New Roman', 'Times', serif",
};

const TEXT_ALIGN_TO_ANCHOR: Record<BuilderTextAlign, 'start' | 'middle' | 'end'> = {
  left: 'start',
  center: 'middle',
  right: 'end',
};

/** Blend a hex color toward white to create a lighter tint. amount=0.7 → 70% white. */
function lightenHex(hex: string, amount = 0.7): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lr = Math.round(r + (255 - r) * amount);
  const lg = Math.round(g + (255 - g) * amount);
  const lb = Math.round(b + (255 - b) * amount);
  return '#' + [lr, lg, lb].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export const SvgBuilderBox: FC<SvgBuilderBoxProps> = ({ config, selected = false }) => {
  const {
    x, y, width, height,
    borderStyle, borderColor, borderStroke, fillColor,
    mode, typography,
    spreadsheetRows, spreadsheetCols, spreadsheetData,
    graphType, graphTitle, graphCategories, graphValues, graphSeries,
    graphShowLegend, graphShowGridLines, graphShowSecondaryGridLines, graphShowCategories,
    graphShowYLabels, freeDrawElements,
  } = config;

  const fontWeight = typography.bold ? 700 : 400;
  const fontStyle = typography.italic ? 'italic' : 'normal';

  const store = useBuilderStore();
  const interactiveChartMode = store.interactiveChartMode;
  const { zoom, panX, panY } = useUiStore();

  // Store the yScale and margin from SvgLineChart so drag handler can convert coords
  const yScaleRef = useRef<d3.ScaleLinear<number, number> | null>(null);
  const chartMarginRef = useRef<{ top: number; left: number }>({ top: 0, left: 0 });
  const rafRef = useRef<number>(0);
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);

  const handleScaleReady = useCallback((yScale: d3.ScaleLinear<number, number>, margin: { top: number; left: number }) => {
    yScaleRef.current = yScale;
    chartMarginRef.current = margin;
  }, []);

  const handlePointDragStart = useCallback((seriesIndex: number, dataIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (!svg || !yScaleRef.current) return;

    const currentYScale = yScaleRef.current;
    const currentMargin = chartMarginRef.current;

    const handleDrag = (me: MouseEvent) => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = svg.getBoundingClientRect();
        const { zoom: currentZoom, panX: currentPanX, panY: currentPanY, canvasWidth: cw } = useUiStore.getState();
        const ds = cw / rect.width;

        // Screen → SVG coords
        const svgX = (me.clientX - rect.left) * ds / currentZoom - currentPanX / currentZoom;
        const svgY = (me.clientY - rect.top) * ds / currentZoom - currentPanY / currentZoom;

        // SVG → box-local
        const boxLocalY = svgY - config.y;

        // Box-local → chart-area
        const chartAreaY = boxLocalY - currentMargin.top;

        // Chart-area → data value
        const rawValue = currentYScale.invert(chartAreaY);
        const value = Math.max(0, Math.round(rawValue));

        useBuilderStore.getState().setGraphSeriesDataPoint(seriesIndex, dataIndex, value);
      });
    };

    const handleDragEnd = () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', handleDrag);
      window.removeEventListener('mouseup', handleDragEnd);
    };

    window.addEventListener('mousemove', handleDrag);
    window.addEventListener('mouseup', handleDragEnd);
  }, [config.y]);

  const handleIconDragStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const svg = (e.currentTarget as SVGElement).ownerSVGElement;
    if (!svg) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const startSvgPt = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    const origX = useBuilderStore.getState().config.spreadsheetIconDetachedX;
    const origY = useBuilderStore.getState().config.spreadsheetIconDetachedY;

    const handleMove = (me: MouseEvent) => {
      const movePt = svg.createSVGPoint();
      movePt.x = me.clientX;
      movePt.y = me.clientY;
      const moveSvgPt = movePt.matrixTransform(svg.getScreenCTM()?.inverse());
      const dx = moveSvgPt.x - startSvgPt.x;
      const dy = moveSvgPt.y - startSvgPt.y;
      useBuilderStore.getState().setSpreadsheetIconDetachedPosition(origX + dx, origY + dy);
    };

    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }, []);

  const [arrowDragging, setArrowDragging] = useState(false);
  const arrowDraggingRef = useRef(false);

  const handleArrowDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const svg = (e.currentTarget as SVGElement).ownerSVGElement;
    if (!svg) return;

    // Already in drag mode? Bail.
    if (arrowDraggingRef.current) return;
    arrowDraggingRef.current = true;
    setArrowDragging(true);

    const snapToClosest = (clientX: number, clientY: number) => {
      const movePt = svg.createSVGPoint();
      movePt.x = clientX;
      movePt.y = clientY;
      const svgPt = movePt.matrixTransform(svg.getScreenCTM()?.inverse());
      const c = useBuilderStore.getState().config;
      const lx = svgPt.x - c.x;
      const ly = svgPt.y - c.y;

      const candidates: { anchor: CircleAnchor; cx: number; cy: number }[] = [];
      if (c.cornerCircleTopLeft)     candidates.push({ anchor: 'topLeft',     cx: 0,           cy: 0 });
      if (c.cornerCircleTopRight)    candidates.push({ anchor: 'topRight',    cx: c.width,     cy: 0 });
      if (c.cornerCircleBottomLeft)  candidates.push({ anchor: 'bottomLeft',  cx: 0,           cy: c.height });
      if (c.cornerCircleBottomRight) candidates.push({ anchor: 'bottomRight', cx: c.width,     cy: c.height });
      if (c.cornerCircleTopMid)      candidates.push({ anchor: 'topMid',      cx: c.width / 2, cy: 0 });
      if (c.cornerCircleRightMid)    candidates.push({ anchor: 'rightMid',    cx: c.width,     cy: c.height / 2 });
      if (c.cornerCircleBottomMid)   candidates.push({ anchor: 'bottomMid',   cx: c.width / 2, cy: c.height });
      if (c.cornerCircleLeftMid)     candidates.push({ anchor: 'leftMid',     cx: 0,           cy: c.height / 2 });
      if (candidates.length === 0) return;

      let best = candidates[0];
      let bestDist = Infinity;
      for (const cand of candidates) {
        const dx = cand.cx - lx;
        const dy = cand.cy - ly;
        const d = dx * dx + dy * dy;
        if (d < bestDist) { bestDist = d; best = cand; }
      }
      if (best.anchor !== c.handleArrowAnchor) {
        useBuilderStore.getState().setHandleArrowAnchor(best.anchor);
      }
    };

    const handleMove = (me: MouseEvent) => snapToClosest(me.clientX, me.clientY);

    const endDragMode = (me: MouseEvent) => {
      // The committing click should not propagate to other elements (cells, etc.)
      me.stopPropagation();
      me.preventDefault();
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', endDragMode, true);
      arrowDraggingRef.current = false;
      setArrowDragging(false);
    };

    window.addEventListener('mousemove', handleMove);
    // Defer the click-to-end listener so the dblclick's own up event doesn't trigger it.
    setTimeout(() => {
      if (arrowDraggingRef.current) {
        window.addEventListener('mousedown', endDragMode, true);
      }
    }, 0);
  }, []);

  const handleBarDragStart = useCallback((dataIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (!svg || !yScaleRef.current) return;

    setActiveBarIndex(dataIndex);

    const currentYScale = yScaleRef.current;
    const currentMargin = chartMarginRef.current;

    const handleDrag = (me: MouseEvent) => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const rect = svg.getBoundingClientRect();
        const { zoom: currentZoom, panX: currentPanX, panY: currentPanY, canvasWidth: cw } = useUiStore.getState();
        const ds = cw / rect.width;

        const svgY = (me.clientY - rect.top) * ds / currentZoom - currentPanY / currentZoom;
        const boxLocalY = svgY - config.y;
        const chartAreaY = boxLocalY - currentMargin.top;
        const rawValue = currentYScale.invert(chartAreaY);
        const value = Math.max(0, Math.round(rawValue));

        useBuilderStore.getState().setGraphValueAtIndex(dataIndex, value);
      });
    };

    const handleDragEnd = () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', handleDrag);
      window.removeEventListener('mouseup', handleDragEnd);
    };

    window.addEventListener('mousemove', handleDrag);
    window.addEventListener('mouseup', handleDragEnd);
  }, [config.y]);

  return (
    <>
    <g id="Builder-Box" transform={`translate(${x}, ${y})`}>
      {/* Clip path for inner content */}
      <defs>
        <clipPath id={CLIP_ID}>
          <rect x={0} y={0} width={width} height={height} />
        </clipPath>
      </defs>

      {/* Background fill (rendered before content so content sits on top) */}
      <rect x={0} y={0} width={width} height={height} fill={fillColor} stroke="none" />

      {/* Clipped content area */}
      <g id="Content" clipPath={`url(#${CLIP_ID})`}>
        {/* Per-cell background colors — rendered first so fills sit below all other elements */}
        {mode === 'spreadsheet' && spreadsheetRows > 0 && Object.keys(config.spreadsheetCellColors).length > 0 && (
          <CellBackgrounds
            width={width}
            height={height}
            rows={spreadsheetRows}
            cols={spreadsheetCols}
            cellColors={config.spreadsheetCellColors}
            opacity={config.spreadsheetCellOpacity}
          />
        )}

        {/* Cell lines grid — shown immediately when toggled on */}
        {mode === 'spreadsheet' && config.spreadsheetShowCellLines && spreadsheetRows > 0 && (
          <CellLinesGrid
            width={width}
            height={height}
            rows={spreadsheetRows}
            cols={spreadsheetCols}
            lineWidth={config.spreadsheetCellLineWidth}
            lineColor={config.spreadsheetCellLineColor}
          />
        )}

        {/* Column letters (A, B, C...) in the first row */}
        {mode === 'spreadsheet' && config.spreadsheetShowLetters && spreadsheetRows > 0 && spreadsheetCols > 0 && (
          <ColumnLetters
            width={width}
            height={height}
            rows={spreadsheetRows}
            cols={spreadsheetCols}
            color={config.spreadsheetLetterColor}
            size={config.spreadsheetLetterSize}
          />
        )}

        {/* Corner triangle in top-left cell */}
        {mode === 'spreadsheet' && config.spreadsheetShowCornerTriangle && spreadsheetRows > 0 && (
          <CornerTriangle rows={spreadsheetRows} height={height} color={borderColor} />
        )}

        {/* Row numbers (1, 2, 3...) along the left */}
        {mode === 'spreadsheet' && config.spreadsheetShowNumbers && spreadsheetRows > 0 && (
          <RowNumbers
            height={height}
            rows={spreadsheetRows}
            color={config.spreadsheetNumberColor}
            size={config.spreadsheetNumberSize}
          />
        )}

        {/* Full spreadsheet content (headers, row numbers, data) — only when data exists */}
        {mode === 'spreadsheet' && spreadsheetRows > 0 && spreadsheetCols > 0 && Object.keys(spreadsheetData).some((k) => spreadsheetData[k] !== '') && (
          <SpreadsheetContent
            width={width}
            height={height}
            rows={spreadsheetRows}
            cols={spreadsheetCols}
            data={spreadsheetData}
            fontSize={typography.fontSize}
            fontColor={typography.fontColor}
            fontWeight={fontWeight}
            fontStyle={fontStyle}
            fontFamily={typography.fontFamily}
            textAlign={typography.textAlign}
            showCellLines={config.spreadsheetShowCellLines}
          />
        )}

        {/* Clickable cell overlays for painting & typing on canvas */}
        {mode === 'spreadsheet' && spreadsheetRows > 0 && (
          <ClickableCellOverlay
            width={width}
            height={height}
            rows={spreadsheetRows}
            cols={spreadsheetCols}
          />
        )}

        {mode === 'graph' && (
          <GraphContent
            width={width}
            height={height}
            graphType={graphType}
            title={graphTitle}
            showTitle={config.graphShowTitle}
            categories={graphCategories}
            values={graphValues}
            graphSeries={graphSeries}
            showLegend={graphShowLegend}
            showGridLines={graphShowGridLines}
            showSecondaryGridLines={graphShowSecondaryGridLines}
            showCategories={graphShowCategories}
            showYLabels={graphShowYLabels}
            lineStroke={config.graphLineStroke}
            bgColor={fillColor}
            gridLineColor={config.graphGridLineColor}
            gridLineStroke={config.graphGridLineStroke}
            gridLineCount={config.graphGridLineCount}
            secondaryGridLineCount={config.graphSecondaryGridLineCount}
            baseLineColor={config.graphBaseLineColor}
            baseLineStroke={config.graphBaseLineStroke}
            bottomLineColor={config.graphBottomLineColor}
            bottomLineStroke={config.graphBottomLineStroke}
            categorySize={config.graphCategorySize}
            valueSize={config.graphValueSize}
            valueColor={config.graphValueColor}
            valueBold={config.graphValueBold}
            valueItalic={config.graphValueItalic}
            markerSize={config.graphMarkerSize}
            barStrokeColor={config.graphBarStrokeColor}
            barStrokeWidth={config.graphBarStrokeWidth}
            barFillColor={config.graphBarFillColor}
            borderColor={borderColor}
            freeDrawElements={freeDrawElements}
            activeBarIndex={activeBarIndex}
            interactiveMode={interactiveChartMode && (graphType === 'line' || graphType === 'bar')}
            onPointDragStart={handlePointDragStart}
            onBarDragStart={handleBarDragStart}
            onScaleReady={handleScaleReady}
          />
        )}

        {/* Text boxes */}
        <TextBoxLayer typography={typography} />

        {/* Drawing preview */}
        <TextBoxDrawingPreview />

      </g>

      {borderStyle !== 'none' && (
        <>
          {/* Dashed-fill: light tint solid lines — rendered after content so they sit on top */}
          {borderStyle === 'dashed-fill' && (
            <>
              <line x1={0} y1={0} x2={width} y2={0} stroke={lightenHex(borderColor)} strokeWidth={borderStroke} />
              <line x1={0} y1={height} x2={width} y2={height} stroke={lightenHex(borderColor)} strokeWidth={borderStroke} />
              <line x1={0} y1={0} x2={0} y2={height} stroke={lightenHex(borderColor)} strokeWidth={borderStroke} />
              <line x1={width} y1={0} x2={width} y2={height} stroke={lightenHex(borderColor)} strokeWidth={borderStroke} />
            </>
          )}

          {/* Border strokes — rendered AFTER content so they sit on top */}
          {(borderStyle === 'dashed-fill' || borderStyle === 'dashed') && (() => {
            const dashLen = borderStroke * 3;
            const gapLen = borderStroke * 2;
            const unit = dashLen + gapLen;

            const hCount = Math.max(1, Math.round(width / unit));
            const hDash = width / hCount - gapLen;
            const hPattern = `${hDash} ${gapLen}`;

            const vCount = Math.max(1, Math.round(height / unit));
            const vDash = height / vCount - gapLen;
            const vPattern = `${vDash} ${gapLen}`;

            return (
              <>
                {/* Top */}
                <line x1={0} y1={0} x2={width} y2={0} stroke={borderColor} strokeWidth={borderStroke} strokeDasharray={hPattern} />
                {/* Bottom */}
                <line x1={0} y1={height} x2={width} y2={height} stroke={borderColor} strokeWidth={borderStroke} strokeDasharray={hPattern} />
                {/* Left */}
                <line x1={0} y1={0} x2={0} y2={height} stroke={borderColor} strokeWidth={borderStroke} strokeDasharray={vPattern} />
                {/* Right */}
                <line x1={width} y1={0} x2={width} y2={height} stroke={borderColor} strokeWidth={borderStroke} strokeDasharray={vPattern} />
                {/* Corner squares */}
                <rect x={-borderStroke / 2} y={-borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
                <rect x={width - borderStroke / 2} y={-borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
                <rect x={-borderStroke / 2} y={height - borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
                <rect x={width - borderStroke / 2} y={height - borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
              </>
            );
          })()}

          {borderStyle === 'solid' && (
            <>
              <rect x={0} y={0} width={width} height={height} fill="none" stroke={borderColor} strokeWidth={borderStroke} />
              {/* Corner squares */}
              <rect x={-borderStroke / 2} y={-borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
              <rect x={width - borderStroke / 2} y={-borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
              <rect x={-borderStroke / 2} y={height - borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
              <rect x={width - borderStroke / 2} y={height - borderStroke / 2} width={borderStroke} height={borderStroke} fill={borderColor} />
            </>
          )}
        </>
      )}

      {/* Selection outline + resize handles */}
      {selected && (
        <g data-interactive="true" data-export-ignore="true">
          <rect
            x={-4}
            y={-4}
            width={width + 8}
            height={height + 8}
            fill="none"
            stroke="#3B82F6"
            strokeWidth={1.5}
            strokeDasharray="8 4"
            style={{ pointerEvents: 'none' }}
          />
          {/* Edge handles — invisible hit areas for resize cursors */}
          <rect x={width - 4} y={0} width={8} height={height} fill="transparent" data-resize="right" style={{ cursor: 'ew-resize' }} />
          <rect x={0} y={height - 4} width={width} height={8} fill="transparent" data-resize="bottom" style={{ cursor: 'ns-resize' }} />
          <rect x={-4} y={0} width={8} height={height} fill="transparent" data-resize="left" style={{ cursor: 'ew-resize' }} />
          <rect x={0} y={-4} width={width} height={8} fill="transparent" data-resize="top" style={{ cursor: 'ns-resize' }} />
          {/* Corner handles */}
          <rect x={-5} y={-5} width={10} height={10} fill="#3B82F6" data-resize="top-left" style={{ cursor: 'nwse-resize' }} />
          <rect x={width - 5} y={-5} width={10} height={10} fill="#3B82F6" data-resize="top-right" style={{ cursor: 'nesw-resize' }} />
          <rect x={-5} y={height - 5} width={10} height={10} fill="#3B82F6" data-resize="bottom-left" style={{ cursor: 'nesw-resize' }} />
          <rect x={width - 5} y={height - 5} width={10} height={10} fill="#3B82F6" data-resize="bottom-right" style={{ cursor: 'nwse-resize' }} />
        </g>
      )}

      {/* Bottom-right resize grip */}
      {config.showResizeGrip && (
        <rect
          x={width - config.resizeGripSize / 3 + config.resizeGripOffsetX}
          y={height - config.resizeGripSize / 3 + config.resizeGripOffsetY}
          width={config.resizeGripSize}
          height={config.resizeGripSize}
          rx={3}
          fill={config.resizeGripColor}
          data-resize="bottom-right"
          data-interactive="true"
          style={{ cursor: 'nwse-resize' }}
        />
      )}

      {/* Corner circles */}
      {config.showCornerCircles && (() => {
        const r = config.cornerCircleSize / 2;
        const fill = config.cornerCircleOutline ? '#FFFFFF' : config.cornerCircleColor;
        const stroke = config.cornerCircleOutline ? config.cornerCircleColor : 'none';
        const strokeWidth = config.cornerCircleOutline ? config.cornerCircleStrokeWidth : 0;
        return (
          <g data-corner-circles="true" style={{ pointerEvents: 'none' }}>
            {config.cornerCircleTopLeft && (
              <circle cx={0} cy={0} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {config.cornerCircleTopRight && (
              <circle cx={width} cy={0} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {config.cornerCircleBottomLeft && (
              <circle cx={0} cy={height} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {config.cornerCircleBottomRight && (
              <circle cx={width} cy={height} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {/* Edge midpoints */}
            {config.cornerCircleTopMid && (
              <circle cx={width / 2} cy={0} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {config.cornerCircleRightMid && (
              <circle cx={width} cy={height / 2} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {config.cornerCircleBottomMid && (
              <circle cx={width / 2} cy={height} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
            {config.cornerCircleLeftMid && (
              <circle cx={0} cy={height / 2} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
            )}
          </g>
        );
      })()}

      {/* Handle arrow — anchored to a corner/midpoint circle, double-click to enter drag mode (snaps to closest circle) */}
      {config.showHandleArrow && (() => {
        // Anchor position + rotation lookup. Rotation is in degrees clockwise from "up".
        const ANCHOR_POS: Record<CircleAnchor, { x: number; y: number; angle: number }> = {
          topLeft:     { x: 0,         y: 0,           angle: -45 },
          topRight:    { x: width,     y: 0,           angle:  45 },
          bottomLeft:  { x: 0,         y: height,      angle: -135 },
          bottomRight: { x: width,     y: height,      angle:  135 },
          topMid:      { x: width / 2, y: 0,           angle:  0 },
          rightMid:    { x: width,     y: height / 2,  angle:  90 },
          bottomMid:   { x: width / 2, y: height,      angle:  180 },
          leftMid:     { x: 0,         y: height / 2,  angle: -90 },
        };

        // Pick a fallback anchor if the current one is hidden
        const visibleByAnchor: Record<CircleAnchor, boolean> = {
          topLeft:     config.cornerCircleTopLeft,
          topRight:    config.cornerCircleTopRight,
          bottomLeft:  config.cornerCircleBottomLeft,
          bottomRight: config.cornerCircleBottomRight,
          topMid:      config.cornerCircleTopMid,
          rightMid:    config.cornerCircleRightMid,
          bottomMid:   config.cornerCircleBottomMid,
          leftMid:     config.cornerCircleLeftMid,
        };
        const showCircles = config.showCornerCircles;
        const anchorKey: CircleAnchor =
          showCircles && visibleByAnchor[config.handleArrowAnchor]
            ? config.handleArrowAnchor
            : (showCircles
                ? ((['topRight','topLeft','bottomRight','bottomLeft','topMid','rightMid','bottomMid','leftMid'] as CircleAnchor[])
                    .find((k) => visibleByAnchor[k]) ?? config.handleArrowAnchor)
                : config.handleArrowAnchor);

        const anchor = ANCHOR_POS[anchorKey];

        // Geometry — drawn in "upward" orientation (base at origin, stem going up),
        // then rotated to face outward. Reference shape: "rotate clockwise" (↻) icon —
        // white base circle on the box edge, vertical stem, a 180° CW curl on the LEFT
        // side of the curl circle (bottom → 9 o'clock → top), then a short horizontal
        // extension going RIGHT from the top of the curl, ending in a right-pointing arrowhead.
        const stemLen = config.handleArrowSize * 0.5;   // stem 50% smaller
        const curlR = stemLen * 0.5;                    // curl scales with stem (also 50% smaller)
        const baseR = Math.max(4, stemLen * 0.2);
        const shaftLen = curlR * 0.55;                  // horizontal shaft after the curl
        const headLen = curlR * 0.7;                    // arrowhead length
        const headWidth = curlR * 0.85;                 // arrowhead base width
        // Single stroke shared by stem, curl, shaft, and base circle so they all match visually.
        const stroke = config.handleArrowStrokeWidth * 1.5;
        const color = config.handleArrowColor;

        // Curl circle centered at (0, -stemLen - curlR). Arc enters at 6 o'clock (stem top)
        // and travels CW via the LEFT (9 o'clock) to 12 o'clock (top) — a 180° half-circle
        // bulging to the left. From 12 o'clock, a horizontal shaft extends to the right.
        const stemTopY = -stemLen;
        const curlTopY = -stemLen - 2 * curlR;   // 12 o'clock
        const arcStartX = 0;
        const arcStartY = stemTopY;              // 6 o'clock (where stem meets curl)
        const arcEndX = 0;                        // 12 o'clock (top of curl, x=0)
        const arcEndY = curlTopY;
        const shaftEndX = arcEndX + shaftLen;    // end of the horizontal shaft
        const shaftEndY = arcEndY;

        // Stem → curl (180° CW via left) → horizontal shaft to the right.
        const pathD = [
          `M 0 ${-baseR}`,
          `L ${arcStartX} ${arcStartY}`,
          `A ${curlR} ${curlR} 0 0 1 ${arcEndX} ${arcEndY}`,
          `L ${shaftEndX} ${shaftEndY}`,
        ].join(' ');

        // Arrowhead: filled triangle with TIP pointing horizontally right at the end of the
        // shaft. Base is vertical (perpendicular to the horizontal shaft direction), centered
        // on the shaft end.
        const tipX = shaftEndX + headLen;
        const tipY = shaftEndY;
        const baseLX = shaftEndX;
        const baseLY = shaftEndY - headWidth / 2;
        const baseRX = shaftEndX;
        const baseRY = shaftEndY + headWidth / 2;

        // Hit area bounds (in the upward-orientation local frame, before rotation).
        // The curl bulges left to -curlR, and the arrow extends right to tipX.
        const hitMinX = -curlR - 8;
        const hitMaxX =  tipX + 8;
        const hitMinY = curlTopY - headWidth / 2 - 8;
        const hitMaxY =  baseR + 8;

        return (
          <g
            data-handle-arrow="true"
            transform={`translate(${anchor.x}, ${anchor.y}) rotate(${anchor.angle})`}
          >
            {/* Selection highlight when in drag mode */}
            {arrowDragging && (
              <circle
                cx={0}
                cy={0}
                r={baseR + 4}
                fill="none"
                stroke="#3B82F6"
                strokeWidth={1.5}
                strokeDasharray="3 3"
                style={{ pointerEvents: 'none' }}
              />
            )}
            {/* Stem + curl */}
            <path
              d={pathD}
              fill="none"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ pointerEvents: 'none' }}
            />
            {/* Arrowhead */}
            <polygon
              points={`${tipX},${tipY} ${baseLX},${baseLY} ${baseRX},${baseRY}`}
              fill={color}
              style={{ pointerEvents: 'none' }}
            />
            {/* Anchor base circle (drawn after stem so the stem appears to come out from behind it) */}
            <circle
              cx={0}
              cy={0}
              r={baseR}
              fill="#FFFFFF"
              stroke={color}
              strokeWidth={stroke}
              style={{ pointerEvents: 'none' }}
            />
            {/* Invisible hit area for double-click — wider than the visible shape */}
            <rect
              x={hitMinX}
              y={hitMinY}
              width={hitMaxX - hitMinX}
              height={hitMaxY - hitMinY}
              fill="transparent"
              data-interactive="true"
              style={{ cursor: arrowDragging ? 'grabbing' : 'pointer' }}
              onDoubleClick={handleArrowDoubleClick}
            />
          </g>
        );
      })()}

      {/* Top-left dropdown icon (anchored to box, outside clip path so it overlaps the border) */}
      {config.spreadsheetShowTopLeftIcon && !config.spreadsheetIconDetached && (
        <TopLeftIcon
          fill={config.spreadsheetIconFill}
          stroke={config.spreadsheetIconStroke}
          strokeWidth={config.spreadsheetIconStrokeWidth}
          scale={config.spreadsheetIconScale}
          triangleSize={config.spreadsheetIconTriangleSize}
          offsetX={config.spreadsheetIconOffsetX}
          offsetY={config.spreadsheetIconOffsetY}
        />
      )}
    </g>

    {/* Detached dropdown icon — free-floating, draggable, in absolute canvas coords */}
    {config.spreadsheetShowTopLeftIcon && config.spreadsheetIconDetached && (
      <g transform={`translate(${config.spreadsheetIconDetachedX}, ${config.spreadsheetIconDetachedY})`}>
        <TopLeftIcon
          fill={config.spreadsheetIconFill}
          stroke={config.spreadsheetIconStroke}
          strokeWidth={config.spreadsheetIconStrokeWidth}
          scale={config.spreadsheetIconScale}
          triangleSize={config.spreadsheetIconTriangleSize}
          offsetX={0}
          offsetY={0}
          detached
          onMouseDown={handleIconDragStart}
        />
      </g>
    )}
    </>
  );
};

/* ── Corner triangle in top-left cell ─────────────── */

interface CornerTriangleProps {
  rows: number;
  height: number;
  color: string;
}

const CornerTriangle: FC<CornerTriangleProps> = ({ rows, height, color }) => {
  const cellH = height / rows;
  const cellDim = Math.min(GRID_LEFT_OFFSET, cellH);
  const pad = cellDim * 0.15;
  const size = (cellDim - pad * 2) * 0.51;
  const radius = Math.max(0.5, size * 0.3);
  // Bottom-right corner of the top-left cell, inset proportionally
  const x1 = GRID_LEFT_OFFSET - pad;
  const y1 = cellH - pad;

  return (
    <path
      d={`M${x1},${y1} L${x1 - size},${y1} L${x1},${y1 - size} Z`}
      fill={color}
      strokeLinejoin="round"
      stroke={color}
      strokeWidth={radius}
    />
  );
};

/* ── Top-left dropdown icon ───────────────────────── */

interface TopLeftIconProps {
  fill: string;
  stroke: string;
  strokeWidth: number;
  scale: number;
  triangleSize: number;
  offsetX: number;
  offsetY: number;
  detached?: boolean;
  onMouseDown?: (e: React.MouseEvent) => void;
}

const TopLeftIcon: FC<TopLeftIconProps> = ({ fill, stroke, strokeWidth: sw, scale, triangleSize, offsetX, offsetY, detached, onMouseDown }) => {
  const baseSize = 38;
  const boxSize = baseSize * scale;
  const gap = 4;
  // When detached, the parent <g> handles absolute positioning, so render at (0,0)
  const x = detached ? 0 : -boxSize - gap + offsetX;
  const y = detached ? 0 : -boxSize - gap + offsetY;
  const triW = 20.5 * scale * triangleSize;
  const triH = 13.6 * scale * triangleSize;
  const cx = x + boxSize / 2;
  const triTop = y + boxSize / 2 - 5 * scale;

  return (
    <g
      id="Dropdown-Icon"
      onMouseDown={onMouseDown}
      data-interactive={detached ? 'true' : undefined}
      style={detached ? { cursor: 'grab' } : undefined}
    >
      {/* Outer square */}
      <rect
        x={x}
        y={y}
        width={boxSize}
        height={boxSize}
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
      />
      {/* Downward triangle */}
      <polygon
        points={`${cx - triW / 2},${triTop} ${cx + triW / 2},${triTop} ${cx},${triTop + triH}`}
        fill={stroke}
      />
    </g>
  );
};

/* ── Cell lines grid (light green lines only) ─────── */

interface CellLinesGridProps {
  width: number;
  height: number;
  rows: number;
  cols: number;
  lineWidth: number;
  lineColor: string;
}

const GRID_LEFT_OFFSET = 80;

const CellLinesGrid: FC<CellLinesGridProps> = ({ width, height, rows, cols, lineWidth, lineColor }) => {
  const usableW = width - GRID_LEFT_OFFSET;
  const cellW = cols > 0 ? usableW / cols : 0;
  const cellH = height / rows;

  return (
    <g id="Cell-Grid-Lines">
      {/* Horizontal dividers between rows */}
      {Array.from({ length: rows - 1 }, (_, i) => {
        const y = (i + 1) * cellH;
        return <line key={`h-${i}`} x1={0} y1={y} x2={width} y2={y} stroke={lineColor} strokeWidth={lineWidth} />;
      })}
      {/* Sidebar separator */}
      {cols > 0 && (
        <line x1={GRID_LEFT_OFFSET} y1={0} x2={GRID_LEFT_OFFSET} y2={height} stroke={lineColor} strokeWidth={lineWidth} />
      )}
      {/* Vertical dividers between columns */}
      {Array.from({ length: cols - 1 }, (_, i) => {
        const x = GRID_LEFT_OFFSET + (i + 1) * cellW;
        return <line key={`v-${i}`} x1={x} y1={0} x2={x} y2={height} stroke={lineColor} strokeWidth={lineWidth} />;
      })}
    </g>
  );
};

/* ── Column letters (A, B, C...) along the top ────── */

interface ColumnLettersProps {
  width: number;
  height: number;
  rows: number;
  cols: number;
  color: string;
  size: number;
}

const ColumnLetters: FC<ColumnLettersProps> = ({ width, height, rows, cols, color, size }) => {
  const usableW = width - GRID_LEFT_OFFSET;
  const cellW = usableW / cols;
  const cellH = height / rows;

  return (
    <g id="Column-Letters">
      {Array.from({ length: cols }, (_, ci) => (
        <text
          key={`letter-${ci}`}
          x={GRID_LEFT_OFFSET + ci * cellW + cellW / 2}
          y={cellH / 2 + size * 0.38}
          fontSize={size}
          fontWeight={500}
          fontFamily={FONT_FAMILY.primary}
          fill={color}
          textAnchor="middle"
        >
          {String.fromCharCode(65 + ci)}
        </text>
      ))}
    </g>
  );
};

/* ── Row numbers (1, 2, 3...) along the left ─────── */

interface RowNumbersProps {
  height: number;
  rows: number;
  color: string;
  size: number;
}

const RowNumbers: FC<RowNumbersProps> = ({ height, rows, color, size }) => {
  const cellH = height / rows;

  return (
    <g id="Row-Numbers">
      {Array.from({ length: rows }, (_, ri) => (
        <text
          key={`num-${ri}`}
          x={GRID_LEFT_OFFSET / 2}
          y={(ri + 1) * cellH + cellH / 2 + size * 0.38}
          fontSize={size}
          fontWeight={500}
          fontFamily={FONT_FAMILY.primary}
          fill={color}
          textAnchor="middle"
        >
          {ri + 1}
        </text>
      ))}
    </g>
  );
};

/* ── Per-cell background colors ────────────────────── */

interface CellBackgroundsProps {
  width: number;
  height: number;
  rows: number;
  cols: number;
  cellColors: Record<string, string>;
  opacity: number;
}

const CellBackgrounds: FC<CellBackgroundsProps> = ({ width, height, rows, cols, cellColors, opacity }) => {
  const usableW = width - GRID_LEFT_OFFSET;
  const cellW = cols > 0 ? usableW / cols : 0;
  const cellH = height / rows;
  const sidebarW = cols > 0 ? GRID_LEFT_OFFSET : width;

  return (
    <g id="Cell-Backgrounds">
      {Object.entries(cellColors).map(([key, color]) => {
        // Corner cell
        if (key === 'CORNER') {
          return (
            <rect key="bg-CORNER" x={0} y={0} width={sidebarW} height={cellH} fill={color} opacity={opacity} />
          );
        }
        // Header cells (H0, H1, ...)
        const hMatch = key.match(/^H(\d+)$/);
        if (hMatch) {
          const ci = parseInt(hMatch[1], 10);
          if (ci >= cols) return null;
          return (
            <rect key={`bg-${key}`} x={GRID_LEFT_OFFSET + ci * cellW} y={0} width={cellW} height={cellH} fill={color} opacity={opacity} />
          );
        }
        // Sidebar cells (S0, S1, ...)
        const sMatch = key.match(/^S(\d+)$/);
        if (sMatch) {
          const ri = parseInt(sMatch[1], 10);
          if (ri >= rows) return null;
          return (
            <rect key={`bg-${key}`} x={0} y={ri * cellH} width={sidebarW} height={cellH} fill={color} opacity={opacity} />
          );
        }
        // Data cells (R0C0, R1C2, ...)
        const match = key.match(/^R(\d+)C(\d+)$/);
        if (!match) return null;
        const ri = parseInt(match[1], 10);
        const ci = parseInt(match[2], 10);
        if (ri >= rows || ci >= cols) return null;
        return (
          <rect key={`bg-${key}`} x={GRID_LEFT_OFFSET + ci * cellW} y={ri * cellH} width={cellW} height={cellH} fill={color} opacity={opacity} />
        );
      })}
    </g>
  );
};

/* ── Spreadsheet sub-component ─────────────────────── */

interface SpreadsheetContentProps {
  width: number;
  height: number;
  rows: number;
  cols: number;
  data: Record<string, string>;
  fontSize: number;
  fontColor: string;
  fontWeight: number;
  fontStyle: string;
  fontFamily: BuilderFontFamily;
  textAlign: BuilderTextAlign;
  showCellLines: boolean;
}

const SpreadsheetContent: FC<SpreadsheetContentProps> = ({
  width, height, rows, cols, data,
  fontSize, fontColor, fontWeight, fontStyle,
  fontFamily, textAlign,
  showCellLines,
}) => {
  const usableW = width - GRID_LEFT_OFFSET;
  const cellW = usableW / cols;
  const cellH = height / rows;
  const resolvedFont = FONT_MAP[fontFamily];
  const anchor = TEXT_ALIGN_TO_ANCHOR[textAlign];

  const getTextX = (cellX: number) => {
    if (textAlign === 'center') return cellX + cellW / 2;
    if (textAlign === 'right') return cellX + cellW - 4;
    return cellX + 4;
  };

  return (
    <g id="Spreadsheet-Data">
      {/* Cell data */}
      {Array.from({ length: rows }, (_, ri) => (
        <g key={`row-${ri}`}>
          {Array.from({ length: cols }, (_, ci) => {
            const cellX = GRID_LEFT_OFFSET + ci * cellW;
            const rowY = ri * cellH;
            const key = `R${ri}C${ci}`;
            const value = data[key] ?? '';
            return (
              <g key={`cell-${ri}-${ci}`}>
                {showCellLines && (
                  <rect
                    x={cellX}
                    y={rowY}
                    width={cellW}
                    height={cellH}
                    fill="none"
                    stroke="#E0E0E0"
                    strokeWidth={0.5}
                  />
                )}
                {value && (
                  <text
                    x={getTextX(cellX)}
                    y={rowY + cellH / 2 + fontSize * 0.35}
                    fontSize={fontSize}
                    fontWeight={fontWeight}
                    fontStyle={fontStyle}
                    fontFamily={resolvedFont}
                    fill={fontColor}
                    textAnchor={anchor}
                  >
                    {value}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

/* ── Clickable cell overlay for canvas painting & typing ── */

interface ClickableCellOverlayProps {
  width: number;
  height: number;
  rows: number;
  cols: number;
}

const ClickableCellOverlay: FC<ClickableCellOverlayProps> = ({ width, height, rows, cols }) => {
  const store = useBuilderStore();
  const usableW = width - GRID_LEFT_OFFSET;
  const cellW = cols > 0 ? usableW / cols : 0;
  const cellH = height / rows;

  const { paintColor, typingMode, editingCell, config: { spreadsheetCellColors: colors, spreadsheetData, typography } } = store;

  // Track last painted cell for shift+click range painting
  const lastPaintedRef = useRef<string | null>(null);

  const handleCellClick = useCallback(
    (key: string, e: React.MouseEvent) => {
      // Priority: typing mode first (data cells only), then paint, then erase
      if (store.typingMode && key.match(/^R\d+C\d+$/)) {
        store.setEditingCell(key);
        return;
      }
      const { paintColor } = store;
      if (paintColor !== null) {
        // Shift+click range fill
        if (e.shiftKey && lastPaintedRef.current) {
          const prev = lastPaintedRef.current;
          // Data cells: rectangular range (same row, same col, or full rectangle)
          const prevData = prev.match(/^R(\d+)C(\d+)$/);
          const curData = key.match(/^R(\d+)C(\d+)$/);
          if (prevData && curData) {
            const r1 = parseInt(prevData[1], 10);
            const r2 = parseInt(curData[1], 10);
            const c1 = parseInt(prevData[2], 10);
            const c2 = parseInt(curData[2], 10);
            const minR = Math.min(r1, r2);
            const maxR = Math.max(r1, r2);
            const minC = Math.min(c1, c2);
            const maxC = Math.max(c1, c2);
            for (let r = minR; r <= maxR; r++) {
              for (let c = minC; c <= maxC; c++) {
                store.setSpreadsheetCellColor(`R${r}C${c}`, paintColor);
              }
            }
            lastPaintedRef.current = key;
            return;
          }
          // Header cells: same row
          const prevH = prev.match(/^H(\d+)$/);
          const curH = key.match(/^H(\d+)$/);
          if (prevH && curH) {
            const c1 = parseInt(prevH[1], 10);
            const c2 = parseInt(curH[1], 10);
            const minC = Math.min(c1, c2);
            const maxC = Math.max(c1, c2);
            for (let c = minC; c <= maxC; c++) {
              store.setSpreadsheetCellColor(`H${c}`, paintColor);
            }
            lastPaintedRef.current = key;
            return;
          }
          // Sidebar cells: same column
          const prevS = prev.match(/^S(\d+)$/);
          const curS = key.match(/^S(\d+)$/);
          if (prevS && curS) {
            const r1 = parseInt(prevS[1], 10);
            const r2 = parseInt(curS[1], 10);
            const minR = Math.min(r1, r2);
            const maxR = Math.max(r1, r2);
            for (let r = minR; r <= maxR; r++) {
              store.setSpreadsheetCellColor(`S${r}`, paintColor);
            }
            lastPaintedRef.current = key;
            return;
          }
        }
        // Single cell paint
        store.setSpreadsheetCellColor(key, paintColor);
        lastPaintedRef.current = key;
      } else if (store.config.spreadsheetCellColors[key]) {
        store.clearSpreadsheetCellColor(key);
        lastPaintedRef.current = null;
      }
    },
    [store],
  );

  const hasPaintMode = paintColor !== null;

  const cursor = (key: string) => {
    if (typingMode && key.startsWith('R')) return 'text';
    if (typingMode || hasPaintMode || colors[key]) return 'pointer';
    return 'default';
  };

  const sidebarW = cols > 0 ? GRID_LEFT_OFFSET : width;

  return (
    <g data-interactive="true">
      {/* Corner cell */}
      <rect
        key="click-CORNER"
        x={0} y={0} width={sidebarW} height={cellH}
        fill="transparent"
        style={{ cursor: cursor('CORNER') }}
        onClick={(e) => handleCellClick('CORNER', e)}
      />
      {/* Header cells */}
      {Array.from({ length: cols }, (_, ci) => {
        const key = `H${ci}`;
        return (
          <rect
            key={`click-${key}`}
            x={GRID_LEFT_OFFSET + ci * cellW} y={0} width={cellW} height={cellH}
            fill="transparent"
            style={{ cursor: cursor(key) }}
            onClick={(e) => handleCellClick(key, e)}
          />
        );
      })}
      {/* Sidebar cells */}
      {Array.from({ length: rows }, (_, ri) => {
        const key = `S${ri}`;
        return (
          <rect
            key={`click-${key}`}
            x={0} y={ri * cellH} width={sidebarW} height={cellH}
            fill="transparent"
            style={{ cursor: cursor(key) }}
            onClick={(e) => handleCellClick(key, e)}
          />
        );
      })}
      {/* Data cells */}
      {Array.from({ length: rows }, (_, ri) =>
        Array.from({ length: cols }, (_, ci) => {
          const key = `R${ri}C${ci}`;
          return (
            <rect
              key={`click-${key}`}
              x={GRID_LEFT_OFFSET + ci * cellW}
              y={ri * cellH}
              width={cellW}
              height={cellH}
              fill="transparent"
              style={{ cursor: cursor(key) }}
              onClick={(e) => handleCellClick(key, e)}
            />
          );
        }),
      )}
      {/* Inline editor for typing mode */}
      {editingCell && (() => {
        const match = editingCell.match(/^R(\d+)C(\d+)$/);
        if (!match) return null;
        const ri = parseInt(match[1], 10);
        const ci = parseInt(match[2], 10);
        const cellX = GRID_LEFT_OFFSET + ci * cellW;
        const cellY = ri * cellH;
        return (
          <InlineCellEditor
            cellKey={editingCell}
            x={cellX}
            y={cellY}
            width={cellW}
            height={cellH}
            initialValue={spreadsheetData[editingCell] ?? ''}
            editorColor={store.config.borderColor}
            typography={typography}
          />
        );
      })()}
    </g>
  );
};

/* ── Inline cell editor (foreignObject input) ──────── */

interface InlineCellEditorProps {
  cellKey: string;
  x: number;
  y: number;
  width: number;
  height: number;
  initialValue: string;
  editorColor: string;
  typography: {
    fontSize: number;
    fontColor: string;
    bold: boolean;
    italic: boolean;
    fontFamily: BuilderFontFamily;
    textAlign: BuilderTextAlign;
  };
}

const InlineCellEditor: FC<InlineCellEditorProps> = ({ cellKey, x, y, width, height, initialValue, editorColor, typography }) => {
  const store = useBuilderStore();
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commit = () => {
    store.setSpreadsheetCell(cellKey, value);
    store.setEditingCell(null);
  };

  return (
    <foreignObject x={x} y={y} width={width} height={height}>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
        style={{
          width: '100%',
          height: '100%',
          border: `2px solid ${editorColor}`,
          borderRadius: 0,
          padding: '0 4px',
          margin: 0,
          boxSizing: 'border-box',
          fontSize: typography.fontSize,
          fontWeight: typography.bold ? 700 : 400,
          fontStyle: typography.italic ? 'italic' : 'normal',
          fontFamily: FONT_MAP[typography.fontFamily],
          color: typography.fontColor,
          textAlign: typography.textAlign,
          background: 'rgba(255,255,255,0.95)',
          outline: 'none',
        }}
      />
    </foreignObject>
  );
};

/* ── Graph sub-component ───────────────────────────── */

interface GraphContentProps {
  width: number;
  height: number;
  graphType: string;
  title: string;
  showTitle: boolean;
  categories: string[];
  values: number[];
  graphSeries: GraphSeries[];
  showLegend: boolean;
  showGridLines: boolean;
  showSecondaryGridLines: boolean;
  showCategories: boolean;
  showYLabels: boolean;
  lineStroke: number;
  bgColor: string;
  gridLineColor: string;
  gridLineStroke: number;
  gridLineCount: number;
  secondaryGridLineCount: number;
  baseLineColor: string;
  baseLineStroke: number;
  bottomLineColor: string;
  bottomLineStroke: number;
  categorySize: number;
  valueSize: number;
  valueColor: string;
  valueBold: boolean;
  valueItalic: boolean;
  markerSize: number;
  barStrokeColor?: string;
  barStrokeWidth?: number;
  barFillColor?: string;
  borderColor?: string;
  freeDrawElements?: FreeDrawElement[];
  activeBarIndex?: number | null;
  interactiveMode?: boolean;
  onPointDragStart?: (seriesIndex: number, dataIndex: number, e: React.MouseEvent) => void;
  onBarDragStart?: (dataIndex: number, e: React.MouseEvent) => void;
  onScaleReady?: (yScale: d3.ScaleLinear<number, number>, margin: { top: number; left: number }) => void;
}

const GraphContent: FC<GraphContentProps> = ({
  width, height, graphType, title, showTitle,
  categories, values, graphSeries, showLegend, showGridLines, showSecondaryGridLines, showCategories, showYLabels,
  lineStroke, bgColor, gridLineColor, gridLineStroke, gridLineCount, secondaryGridLineCount,
  baseLineColor, baseLineStroke, bottomLineColor, bottomLineStroke,
  categorySize, valueSize, valueColor, valueBold, valueItalic,
  markerSize,
  barStrokeColor, barStrokeWidth, barFillColor, borderColor,
  freeDrawElements,
  activeBarIndex, interactiveMode, onPointDragStart, onBarDragStart, onScaleReady,
}) => {
  const series = [{ label: title || 'Series', data: values }];

  switch (graphType) {
    case 'bar':
      return (
        <SvgBarChart
          categories={categories}
          series={series}
          title={title}
          showTitle={showTitle}
          width={width}
          height={height}
          showLegend={showLegend}
          showGridLines={showGridLines}
          showSecondaryGridLines={showSecondaryGridLines}
          showCategories={showCategories}
          showYLabels={showYLabels}
          gridLineColor={gridLineColor}
          gridLineStroke={gridLineStroke}
          gridLineCount={gridLineCount}
          secondaryGridLineCount={secondaryGridLineCount}
          categorySize={categorySize}
          valueSize={valueSize}
          valueColor={valueColor}
          barStrokeColor={barStrokeColor}
          barStrokeWidth={barStrokeWidth}
          barFillColor={barFillColor}
          borderColor={borderColor}
          activeBarIndex={activeBarIndex}
          interactiveMode={interactiveMode}
          onBarDragStart={onBarDragStart}
          onScaleReady={onScaleReady}
        />
      );
    case 'line': {
      const lineSeries = graphSeries.length > 0
        ? graphSeries.map((s) => ({ label: s.label, data: s.data, color: s.color, marker: s.marker, filled: s.filled, visible: s.visible }))
        : series;
      return (
        <SvgLineChart
          categories={categories}
          series={lineSeries}
          title={title}
          width={width}
          height={height}
          showLegend={showLegend}
          showGridLines={showGridLines}
          showSecondaryGridLines={showSecondaryGridLines}
          showCategories={showCategories}
          showYLabels={showYLabels}
          lineStroke={lineStroke}
          bgColor={bgColor}
          gridLineColor={gridLineColor}
          gridLineStroke={gridLineStroke}
          gridLineCount={gridLineCount}
          secondaryGridLineCount={secondaryGridLineCount}
          baseLineColor={baseLineColor}
          baseLineStroke={baseLineStroke}
          bottomLineColor={bottomLineColor}
          bottomLineStroke={bottomLineStroke}
          categorySize={categorySize}
          valueSize={valueSize}
          valueColor={valueColor}
          valueBold={valueBold}
          valueItalic={valueItalic}
          markerSize={markerSize}
          borderColor={borderColor}
          interactiveMode={interactiveMode}
          onPointDragStart={onPointDragStart}
          onScaleReady={onScaleReady}
        />
      );
    }
    case 'pie':
      return (
        <SvgPieChart
          labels={categories}
          values={values}
          title={title}
          width={width}
          height={height}
          showLegend={showLegend}
          borderColor={borderColor}
        />
      );
    case 'donut': {
      const total = values.reduce((s, v) => s + v, 0);
      return (
        <SvgDonutChart
          labels={categories}
          values={values}
          title={title}
          centerValue={String(total)}
          centerLabel="Total"
          width={width}
          height={height}
          showLegend={showLegend}
          borderColor={borderColor}
        />
      );
    }
    case 'area':
      return (
        <SvgAreaChart
          categories={categories}
          series={series}
          title={title}
          width={width}
          height={height}
          showLegend={showLegend}
          showGridLines={showGridLines}
          borderColor={borderColor}
        />
      );
    case 'freedraw':
      return (
        <SvgFreeDrawChart
          width={width}
          height={height}
          elements={freeDrawElements || []}
        />
      );
    default:
      return null;
  }
};

/* ── Text box layer ────────────────────────────────── */

interface TextBoxLayerProps {
  typography: {
    fontSize: number;
    fontColor: string;
    bold: boolean;
    italic: boolean;
    fontFamily: BuilderFontFamily;
    textAlign: BuilderTextAlign;
  };
}

const TextBoxLayer: FC<TextBoxLayerProps> = ({ typography }) => {
  const store = useBuilderStore();
  const { config: { textBoxes }, editingTextBox, selectedTextBox } = store;
  const resolvedFont = FONT_MAP[typography.fontFamily];
  const anchor = TEXT_ALIGN_TO_ANCHOR[typography.textAlign];

  // Delete selected text box on Delete/Backspace key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && store.selectedTextBox && !store.editingTextBox) {
        e.preventDefault();
        store.removeTextBox(store.selectedTextBox);
        store.setSelectedTextBox(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [store]);

  const startDrag = useCallback((e: React.MouseEvent, tb: BuilderTextBox, edge: string | null) => {
    e.stopPropagation();
    store.setSelectedTextBox(tb.id);
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (!svg) return;

    const box = store.config.textBoxes.find((t) => t.id === tb.id);
    if (!box) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    const startMouseX = svgPt.x;
    const startMouseY = svgPt.y;
    const origX = box.x;
    const origY = box.y;
    const origW = box.width;
    const origH = box.height;

    const snap = (v: number) => {
      const { snapToGrid, gridSize } = useUiStore.getState();
      return snapToGrid ? Math.round(v / gridSize) * gridSize : v;
    };

    const handleMove = (me: MouseEvent) => {
      const movePt = svg.createSVGPoint();
      movePt.x = me.clientX;
      movePt.y = me.clientY;
      const moveSvgPt = movePt.matrixTransform(svg.getScreenCTM()?.inverse());
      const dx = moveSvgPt.x - startMouseX;
      const dy = moveSvgPt.y - startMouseY;

      if (!edge) {
        // Move
        store.moveTextBox(tb.id, snap(origX + dx), snap(origY + dy));
      } else {
        // Resize
        let newX = origX, newY = origY, newW = origW, newH = origH;
        if (edge.includes('right')) newW = Math.max(20, snap(origW + dx));
        if (edge.includes('left')) { newW = Math.max(20, snap(origW - dx)); newX = origX + origW - newW; }
        if (edge.includes('bottom')) newH = Math.max(20, snap(origH + dy));
        if (edge.includes('top')) { newH = Math.max(20, snap(origH - dy)); newY = origY + origH - newH; }
        store.resizeTextBox(tb.id, newX, newY, newW, newH);
      }
    };

    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }, [store]);

  const handleDoubleClick = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    store.setEditingTextBox(id);
  }, [store]);

  // Deselect when clicking outside text boxes
  const handleBackgroundClick = useCallback(() => {
    if (selectedTextBox && !editingTextBox) {
      store.setSelectedTextBox(null);
    }
  }, [store, selectedTextBox, editingTextBox]);

  return (
    <g id="Text-Boxes">
      {/* Background click catcher to deselect */}
      {selectedTextBox && (
        <rect x={0} y={0} width={9999} height={9999} fill="transparent" onClick={handleBackgroundClick} />
      )}
      {textBoxes.map((tb) => {
        const isSelected = selectedTextBox === tb.id;
        const isEditing = editingTextBox === tb.id;
        const hs = 6; // handle size
        const clipId = `tb-clip-${tb.id}`;
        return (
          <g key={tb.id}>
            <defs>
              <clipPath id={clipId}>
                <rect x={tb.x} y={tb.y} width={tb.width} height={tb.height} />
              </clipPath>
            </defs>
            {/* Border only when selected */}
            {isSelected && (
              <rect
                x={tb.x} y={tb.y} width={tb.width} height={tb.height}
                fill="none" stroke="#3B82F6" strokeWidth={1.5} strokeDasharray="6 3"
                data-export-ignore="true"
              />
            )}
            {isEditing ? (
              <TextBoxEditor box={tb} typography={typography} />
            ) : (
              <>
                {tb.content && (
                  <g clipPath={`url(#${clipId})`}>
                    <text
                      x={typography.textAlign === 'center' ? tb.x + tb.width / 2 : typography.textAlign === 'right' ? tb.x + tb.width - 4 : tb.x + 4}
                      y={tb.y + typography.fontSize + 4}
                      fontSize={typography.fontSize}
                      fontWeight={typography.bold ? 700 : 400}
                      fontStyle={typography.italic ? 'italic' : 'normal'}
                      fontFamily={resolvedFont}
                      fill={typography.fontColor}
                      textAnchor={anchor}
                    >
                      {tb.content}
                    </text>
                  </g>
                )}
                {/* Click to select, drag to move, double-click to edit */}
                <rect
                  x={tb.x} y={tb.y} width={tb.width} height={tb.height}
                  fill="transparent"
                  style={{ cursor: isSelected ? 'grab' : 'default' }}
                  onMouseDown={(e) => startDrag(e, tb, null)}
                  onDoubleClick={(e) => handleDoubleClick(e, tb.id)}
                />
                {/* Resize handles when selected */}
                {isSelected && (
                  <>
                    {/* Edge handles */}
                    <rect x={tb.x} y={tb.y - 3} width={tb.width} height={6} fill="transparent" style={{ cursor: 'ns-resize' }} onMouseDown={(e) => startDrag(e, tb, 'top')} />
                    <rect x={tb.x} y={tb.y + tb.height - 3} width={tb.width} height={6} fill="transparent" style={{ cursor: 'ns-resize' }} onMouseDown={(e) => startDrag(e, tb, 'bottom')} />
                    <rect x={tb.x - 3} y={tb.y} width={6} height={tb.height} fill="transparent" style={{ cursor: 'ew-resize' }} onMouseDown={(e) => startDrag(e, tb, 'left')} />
                    <rect x={tb.x + tb.width - 3} y={tb.y} width={6} height={tb.height} fill="transparent" style={{ cursor: 'ew-resize' }} onMouseDown={(e) => startDrag(e, tb, 'right')} />
                    {/* Corner handles */}
                    <rect x={tb.x - hs / 2} y={tb.y - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nwse-resize' }} onMouseDown={(e) => startDrag(e, tb, 'top-left')} />
                    <rect x={tb.x + tb.width - hs / 2} y={tb.y - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nesw-resize' }} onMouseDown={(e) => startDrag(e, tb, 'top-right')} />
                    <rect x={tb.x - hs / 2} y={tb.y + tb.height - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nesw-resize' }} onMouseDown={(e) => startDrag(e, tb, 'bottom-left')} />
                    <rect x={tb.x + tb.width - hs / 2} y={tb.y + tb.height - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nwse-resize' }} onMouseDown={(e) => startDrag(e, tb, 'bottom-right')} />
                  </>
                )}
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

/* ── Text box inline editor ────────────────────────── */

interface TextBoxEditorProps {
  box: BuilderTextBox;
  typography: {
    fontSize: number;
    fontColor: string;
    bold: boolean;
    italic: boolean;
    fontFamily: BuilderFontFamily;
    textAlign: BuilderTextAlign;
  };
}

const TextBoxEditor: FC<TextBoxEditorProps> = ({ box, typography }) => {
  const store = useBuilderStore();
  const editorColor = store.config.borderColor;
  const [value, setValue] = useState(box.content);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  const commit = () => {
    store.updateTextBoxContent(box.id, value);
    store.setEditingTextBox(null);
  };

  return (
    <foreignObject x={box.x} y={box.y} width={box.width} height={box.height}>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Escape') commit(); }}
        style={{
          width: '100%',
          height: '100%',
          border: `2px solid ${editorColor}`,
          borderRadius: 0,
          padding: 4,
          margin: 0,
          boxSizing: 'border-box',
          fontSize: typography.fontSize,
          fontWeight: typography.bold ? 700 : 400,
          fontStyle: typography.italic ? 'italic' : 'normal',
          fontFamily: FONT_MAP[typography.fontFamily],
          color: typography.fontColor,
          textAlign: typography.textAlign,
          background: 'rgba(255,255,255,0.95)',
          outline: 'none',
          resize: 'none',
          overflow: 'hidden',
        }}
      />
    </foreignObject>
  );
};

/* ── Text box drawing preview ──────────────────────── */

const TextBoxDrawingPreview: FC = () => {
  const store = useBuilderStore();
  const { drawingTextBox } = store;
  if (!drawingTextBox) return null;

  const previewColor = store.config.borderColor;
  const { startX, startY, currentX, currentY } = drawingTextBox;
  const x = Math.min(startX, currentX);
  const y = Math.min(startY, currentY);
  const w = Math.abs(currentX - startX);
  const h = Math.abs(currentY - startY);

  return (
    <rect
      x={x} y={y} width={w} height={h}
      fill="rgba(67, 160, 71, 0.08)"
      stroke={previewColor}
      strokeWidth={1.5}
      strokeDasharray="6 3"
      data-interactive="true"
      data-export-ignore="true"
      style={{ pointerEvents: 'none' }}
    />
  );
};

/* ── Deco box drawing preview ──────────────────────── */

export const DecoBoxDrawingPreview: FC = () => {
  const store = useBuilderStore();
  const { drawingDecoBox } = store;
  if (!drawingDecoBox) return null;

  const previewColor = store.config.borderColor;
  const { startX, startY, currentX, currentY } = drawingDecoBox;
  const x = Math.min(startX, currentX);
  const y = Math.min(startY, currentY);
  const w = Math.abs(currentX - startX);
  const h = Math.abs(currentY - startY);

  return (
    <rect
      x={x} y={y} width={w} height={h}
      fill="rgba(67, 160, 71, 0.08)"
      stroke={previewColor}
      strokeWidth={1.5}
      strokeDasharray="6 3"
      data-export-ignore="true"
      style={{ pointerEvents: 'none' }}
    />
  );
};

/* ── Deco box layer ────────────────────────────────── */

export const DecoBoxLayer: FC = () => {
  const store = useBuilderStore();
  const { config: { decoBoxes }, selectedDecoBox } = store;

  // Delete selected deco box on Delete/Backspace key
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && store.selectedDecoBox) {
        e.preventDefault();
        store.removeDecoBox(store.selectedDecoBox);
        store.setSelectedDecoBox(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [store]);

  const startDrag = useCallback((e: React.MouseEvent, db: BuilderDecoBox, edge: string | null) => {
    e.stopPropagation();
    store.setSelectedDecoBox(db.id);
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (!svg) return;

    const box = store.config.decoBoxes.find((d) => d.id === db.id);
    if (!box) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgPt = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    const startMouseX = svgPt.x;
    const startMouseY = svgPt.y;
    const origX = box.x;
    const origY = box.y;
    const origW = box.width;
    const origH = box.height;

    const snap = (v: number) => {
      const { snapToGrid, gridSize } = useUiStore.getState();
      return snapToGrid ? Math.round(v / gridSize) * gridSize : v;
    };

    const handleMove = (me: MouseEvent) => {
      const movePt = svg.createSVGPoint();
      movePt.x = me.clientX;
      movePt.y = me.clientY;
      const moveSvgPt = movePt.matrixTransform(svg.getScreenCTM()?.inverse());
      const dx = moveSvgPt.x - startMouseX;
      const dy = moveSvgPt.y - startMouseY;

      if (!edge) {
        store.moveDecoBox(db.id, snap(origX + dx), snap(origY + dy));
      } else {
        let newX = origX, newY = origY, newW = origW, newH = origH;
        if (edge.includes('right')) newW = Math.max(20, snap(origW + dx));
        if (edge.includes('left')) { newW = Math.max(20, snap(origW - dx)); newX = origX + origW - newW; }
        if (edge.includes('bottom')) newH = Math.max(20, snap(origH + dy));
        if (edge.includes('top')) { newH = Math.max(20, snap(origH - dy)); newY = origY + origH - newH; }
        store.resizeDecoBox(db.id, newX, newY, newW, newH);
      }
    };

    const handleUp = () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }, [store]);

  // Deselect when clicking outside deco boxes
  const handleBackgroundClick = useCallback(() => {
    if (selectedDecoBox) {
      store.setSelectedDecoBox(null);
    }
  }, [store, selectedDecoBox]);

  return (
    <g id="Deco-Boxes">
      {selectedDecoBox && (
        <rect x={0} y={0} width={9999} height={9999} fill="transparent" onClick={handleBackgroundClick} />
      )}
      {decoBoxes.map((db) => {
        const isSelected = selectedDecoBox === db.id;
        const hs = 6;
        const { fillColor: dbFill, borderStyle: dbBorderStyle, borderColor: dbBorderColor, borderStroke: dbBorderStroke } = db;

        const dashLen = dbBorderStroke * 3;
        const gapLen = dbBorderStroke * 2;
        const unit = dashLen + gapLen;
        const hCount = Math.max(1, Math.round(db.width / unit));
        const hDash = db.width / hCount - gapLen;
        const hPattern = `${hDash} ${gapLen}`;
        const vCount = Math.max(1, Math.round(db.height / unit));
        const vDash = db.height / vCount - gapLen;
        const vPattern = `${vDash} ${gapLen}`;

        return (
          <g key={db.id}>
            {/* Background fill */}
            <rect x={db.x} y={db.y} width={db.width} height={db.height} fill={dbFill} stroke="none" />

            {dbBorderStyle !== 'none' && (
              <>
                {/* Dashed-fill: light tint solid underlines */}
                {dbBorderStyle === 'dashed-fill' && (
                  <>
                    <line x1={db.x} y1={db.y} x2={db.x + db.width} y2={db.y} stroke={lightenHex(dbBorderColor)} strokeWidth={dbBorderStroke} />
                    <line x1={db.x} y1={db.y + db.height} x2={db.x + db.width} y2={db.y + db.height} stroke={lightenHex(dbBorderColor)} strokeWidth={dbBorderStroke} />
                    <line x1={db.x} y1={db.y} x2={db.x} y2={db.y + db.height} stroke={lightenHex(dbBorderColor)} strokeWidth={dbBorderStroke} />
                    <line x1={db.x + db.width} y1={db.y} x2={db.x + db.width} y2={db.y + db.height} stroke={lightenHex(dbBorderColor)} strokeWidth={dbBorderStroke} />
                  </>
                )}

                {/* Dashed or dashed-fill border */}
                {(dbBorderStyle === 'dashed-fill' || dbBorderStyle === 'dashed') && (
                  <>
                    <line x1={db.x} y1={db.y} x2={db.x + db.width} y2={db.y} stroke={dbBorderColor} strokeWidth={dbBorderStroke} strokeDasharray={hPattern} />
                    <line x1={db.x} y1={db.y + db.height} x2={db.x + db.width} y2={db.y + db.height} stroke={dbBorderColor} strokeWidth={dbBorderStroke} strokeDasharray={hPattern} />
                    <line x1={db.x} y1={db.y} x2={db.x} y2={db.y + db.height} stroke={dbBorderColor} strokeWidth={dbBorderStroke} strokeDasharray={vPattern} />
                    <line x1={db.x + db.width} y1={db.y} x2={db.x + db.width} y2={db.y + db.height} stroke={dbBorderColor} strokeWidth={dbBorderStroke} strokeDasharray={vPattern} />
                    <rect x={db.x - dbBorderStroke / 2} y={db.y - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                    <rect x={db.x + db.width - dbBorderStroke / 2} y={db.y - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                    <rect x={db.x - dbBorderStroke / 2} y={db.y + db.height - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                    <rect x={db.x + db.width - dbBorderStroke / 2} y={db.y + db.height - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                  </>
                )}

                {/* Solid border */}
                {dbBorderStyle === 'solid' && (
                  <>
                    <rect x={db.x} y={db.y} width={db.width} height={db.height} fill="none" stroke={dbBorderColor} strokeWidth={dbBorderStroke} />
                    <rect x={db.x - dbBorderStroke / 2} y={db.y - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                    <rect x={db.x + db.width - dbBorderStroke / 2} y={db.y - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                    <rect x={db.x - dbBorderStroke / 2} y={db.y + db.height - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                    <rect x={db.x + db.width - dbBorderStroke / 2} y={db.y + db.height - dbBorderStroke / 2} width={dbBorderStroke} height={dbBorderStroke} fill={dbBorderColor} />
                  </>
                )}
              </>
            )}

            {/* Selection border */}
            {isSelected && (
              <rect
                x={db.x} y={db.y} width={db.width} height={db.height}
                fill="none" stroke="#3B82F6" strokeWidth={1.5} strokeDasharray="6 3"
                data-export-ignore="true"
              />
            )}
            {/* Click to select, drag to move */}
            <rect
              x={db.x} y={db.y} width={db.width} height={db.height}
              fill="transparent"
              style={{ cursor: isSelected ? 'grab' : 'default' }}
              onMouseDown={(e) => startDrag(e, db, null)}
            />
            {/* Resize handles when selected */}
            {isSelected && (
              <g data-export-ignore="true">
                <rect x={db.x} y={db.y - 3} width={db.width} height={6} fill="transparent" style={{ cursor: 'ns-resize' }} onMouseDown={(e) => startDrag(e, db, 'top')} />
                <rect x={db.x} y={db.y + db.height - 3} width={db.width} height={6} fill="transparent" style={{ cursor: 'ns-resize' }} onMouseDown={(e) => startDrag(e, db, 'bottom')} />
                <rect x={db.x - 3} y={db.y} width={6} height={db.height} fill="transparent" style={{ cursor: 'ew-resize' }} onMouseDown={(e) => startDrag(e, db, 'left')} />
                <rect x={db.x + db.width - 3} y={db.y} width={6} height={db.height} fill="transparent" style={{ cursor: 'ew-resize' }} onMouseDown={(e) => startDrag(e, db, 'right')} />
                <rect x={db.x - hs / 2} y={db.y - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nwse-resize' }} onMouseDown={(e) => startDrag(e, db, 'top-left')} />
                <rect x={db.x + db.width - hs / 2} y={db.y - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nesw-resize' }} onMouseDown={(e) => startDrag(e, db, 'top-right')} />
                <rect x={db.x - hs / 2} y={db.y + db.height - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nesw-resize' }} onMouseDown={(e) => startDrag(e, db, 'bottom-left')} />
                <rect x={db.x + db.width - hs / 2} y={db.y + db.height - hs / 2} width={hs} height={hs} fill="#3B82F6" style={{ cursor: 'nwse-resize' }} onMouseDown={(e) => startDrag(e, db, 'bottom-right')} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};
