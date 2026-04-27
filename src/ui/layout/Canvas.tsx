import { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { useUiStore } from '@data/stores/ui.store.ts';
import { useBuilderStore } from '@data/stores/builder.store.ts';
import { SvgDefs } from '@rendering/svg/shared/SvgDefs.tsx';
import { SvgBuilderBox, DecoBoxLayer, DecoBoxDrawingPreview } from '@rendering/svg/builder/SvgBuilderBox.tsx';
import { SvgGuides } from '@rendering/svg/builder/SvgGuides.tsx';
import { SvgRulers } from '@rendering/svg/builder/SvgRulers.tsx';
import styles from './Canvas.module.css';

type DragMode = 'none' | 'move' | 'resize';
type ResizeEdge = 'right' | 'bottom' | 'left' | 'top' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

const snap = (value: number, gridSize: number) => Math.round(value / gridSize) * gridSize;

export const Canvas: FC = () => {
  const {
    zoom, setZoom, panX, panY, canvasWidth, canvasHeight, snapToGrid, gridSize,
    showGrid, showGuides, draggingGuide,
    addHorizontalGuide, addVerticalGuide,
    updateHorizontalGuide, updateVerticalGuide,
    removeHorizontalGuide, removeVerticalGuide,
    setDraggingGuide,
  } = useUiStore();
  const builderStore = useBuilderStore();
  const { config, selected, setSelected, setPosition, setDimensions } = builderStore;
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragMode, setDragMode] = useState<DragMode>('none');
  const dragRef = useRef({ dx: 0, dy: 0, edge: '' as ResizeEdge, startX: 0, startY: 0, origX: 0, origY: 0, origW: 0, origH: 0 });

  const hasElement = config.mode !== 'none';
  const needsDrawing = !builderStore.boxDrawn;

  const s = useCallback((v: number) => snapToGrid ? snap(v, gridSize) : v, [snapToGrid, gridSize]);

  const toSvgCoords = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      const svg = svgRef.current;
      if (!svg) return { x: 0, y: 0 };
      const rect = svg.getBoundingClientRect();
      const ds = canvasWidth / rect.width; // display scale: SVG units per screen pixel
      return {
        x: (e.clientX - rect.left) * ds - panX,
        y: (e.clientY - rect.top) * ds - panY,
      };
    },
    [panX, panY, canvasWidth],
  );

  const RULER_SIZE = 20;

  const handleRulerDragStart = useCallback(
    (axis: 'h' | 'v', e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const ds = canvasWidth / rect.width;
      if (axis === 'h') {
        const canvasY = (e.clientY - rect.top) * ds - panY;
        const y = snapToGrid ? snap(canvasY, gridSize) : canvasY;
        const guides = useUiStore.getState().horizontalGuides;
        addHorizontalGuide(y);
        setDraggingGuide({ axis: 'h', index: guides.length });
      } else {
        const canvasX = (e.clientX - rect.left) * ds - panX;
        const x = snapToGrid ? snap(canvasX, gridSize) : canvasX;
        const guides = useUiStore.getState().verticalGuides;
        addVerticalGuide(x);
        setDraggingGuide({ axis: 'v', index: guides.length });
      }
    },
    [panX, panY, canvasWidth, snapToGrid, gridSize, addHorizontalGuide, addVerticalGuide, setDraggingGuide],
  );

  const isInsideBox = useCallback(
    (sx: number, sy: number) =>
      builderStore.boxDrawn &&
      sx >= config.x &&
      sx <= config.x + config.width &&
      sy >= config.y &&
      sy <= config.y + config.height,
    [builderStore.boxDrawn, config.x, config.y, config.width, config.height],
  );

  // Double-click to select
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const { x, y } = toSvgCoords(e);
      if (isInsideBox(x, y)) {
        setSelected(true);
      }
    },
    [toSvgCoords, isInsideBox, setSelected, config.x, config.y],
  );

  // Mouse down — start move, resize, or drawing
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const { x, y } = toSvgCoords(e);

      // Guide dragging — check for guide hit targets
      if (showGuides) {
        const target = e.target as SVGElement;
        const guideH = target.getAttribute('data-guide-h');
        const guideV = target.getAttribute('data-guide-v');
        if (guideH !== null) {
          e.preventDefault();
          setDraggingGuide({ axis: 'h', index: Number(guideH) });
          return;
        }
        if (guideV !== null) {
          e.preventDefault();
          setDraggingGuide({ axis: 'v', index: Number(guideV) });
          return;
        }
      }

      // Interactive chart mode or free draw — let hit targets handle the event
      const isFreeDraw = config.mode === 'graph' && config.graphType === 'freedraw';
      if ((builderStore.interactiveChartMode || isFreeDraw) && isInsideBox(x, y)) {
        return;
      }

      // Builder box drawing — mode selected but box not yet drawn
      if (needsDrawing) {
        builderStore.setDrawingBox({ startX: s(x), startY: s(y), currentX: s(x), currentY: s(y) });
        e.preventDefault();
        return;
      }

      // Text box drawing mode — intercept before move/resize
      if (builderStore.textBoxMode && isInsideBox(x, y)) {
        const relX = s(x - config.x);
        const relY = s(y - config.y);
        builderStore.setDrawingTextBox({ startX: relX, startY: relY, currentX: relX, currentY: relY });
        e.preventDefault();
        return;
      }

      // Deco box drawing mode — works anywhere on canvas
      if (builderStore.decoBoxMode) {
        builderStore.setDrawingDecoBox({ startX: s(x), startY: s(y), currentX: s(x), currentY: s(y) });
        e.preventDefault();
        return;
      }

      // Click on blank canvas — deselect
      if (selected && !isInsideBox(x, y)) {
        const target = e.target as SVGElement;
        if (!target.getAttribute('data-resize')) {
          setSelected(false);
          setDragMode('none');
          return;
        }
      }

      if (!selected) return;
      const target = e.target as SVGElement;
      const resizeEdge = target.getAttribute('data-resize') as ResizeEdge | null;

      if (resizeEdge) {
        setDragMode('resize');
        dragRef.current = {
          ...dragRef.current,
          edge: resizeEdge,
          startX: x,
          startY: y,
          origX: config.x,
          origY: config.y,
          origW: config.width,
          origH: config.height,
        };
        e.preventDefault();
      } else if (isInsideBox(x, y)) {
        setDragMode('move');
        dragRef.current = { ...dragRef.current, dx: x - config.x, dy: y - config.y };
      }
    },
    [selected, toSvgCoords, isInsideBox, config.x, config.y, config.width, config.height, builderStore, needsDrawing, s, showGuides, setDraggingGuide],
  );

  // Mouse move
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const { x, y } = toSvgCoords(e);

      // Guide dragging in progress
      if (draggingGuide) {
        if (draggingGuide.axis === 'h') {
          updateHorizontalGuide(draggingGuide.index, snapToGrid ? snap(y, gridSize) : y);
        } else {
          updateVerticalGuide(draggingGuide.index, snapToGrid ? snap(x, gridSize) : x);
        }
        return;
      }

      // Builder box drawing in progress
      if (builderStore.drawingBox) {
        builderStore.setDrawingBox({ ...builderStore.drawingBox, currentX: s(x), currentY: s(y) });
        return;
      }

      // Text box drawing in progress
      if (builderStore.drawingTextBox) {
        const relX = s(Math.max(0, Math.min(x - config.x, config.width)));
        const relY = s(Math.max(0, Math.min(y - config.y, config.height)));
        builderStore.setDrawingTextBox({ ...builderStore.drawingTextBox, currentX: relX, currentY: relY });
        return;
      }

      // Deco box drawing in progress — canvas coordinates
      if (builderStore.drawingDecoBox) {
        builderStore.setDrawingDecoBox({ ...builderStore.drawingDecoBox, currentX: s(x), currentY: s(y) });
        return;
      }

      if (dragMode === 'none' || !selected) return;

      if (dragMode === 'move') {
        setPosition(s(Math.max(0, x - dragRef.current.dx)), s(Math.max(0, y - dragRef.current.dy)));
        return;
      }

      // Resize
      const { edge, startX, startY, origX, origY, origW, origH } = dragRef.current;
      const deltaX = x - startX;
      const deltaY = y - startY;
      let newX = origX, newY = origY, newW = origW, newH = origH;

      if (edge.includes('right')) { newW = Math.max(100, s(origW + deltaX)); }
      if (edge.includes('left')) { newW = Math.max(100, s(origW - deltaX)); newX = origX + origW - newW; }
      if (edge.includes('bottom')) { newH = Math.max(80, s(origH + deltaY)); }
      if (edge.includes('top')) { newH = Math.max(80, s(origH - deltaY)); newY = origY + origH - newH; }

      setPosition(s(Math.max(0, newX)), s(Math.max(0, newY)));
      setDimensions(newW, newH);
    },
    [dragMode, selected, toSvgCoords, setPosition, setDimensions, builderStore, config.x, config.y, config.width, config.height, s, draggingGuide, snapToGrid, gridSize, updateHorizontalGuide, updateVerticalGuide],
  );

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    // Finalize guide dragging
    if (draggingGuide) {
      const svg = svgRef.current;
      if (svg) {
        const rect = svg.getBoundingClientRect();
        const ds = canvasWidth / rect.width;
        const mx = (e.clientX - rect.left) * ds;
        const my = (e.clientY - rect.top) * ds;
        // If mouse is back in the ruler area, remove the guide
        if (draggingGuide.axis === 'h' && my < RULER_SIZE) {
          removeHorizontalGuide(draggingGuide.index);
        } else if (draggingGuide.axis === 'v' && mx < RULER_SIZE) {
          removeVerticalGuide(draggingGuide.index);
        }
      }
      setDraggingGuide(null);
      return;
    }

    // Finalize builder box drawing
    const db = builderStore.drawingBox;
    if (db) {
      const bx = s(Math.min(db.startX, db.currentX));
      const by = s(Math.min(db.startY, db.currentY));
      const bw = Math.max(100, Math.abs(db.currentX - db.startX));
      const bh = Math.max(80, Math.abs(db.currentY - db.startY));
      setPosition(bx, by);
      setDimensions(bw, bh);
      builderStore.setDrawingBox(null);
      builderStore.setBoxDrawn(true);
      return;
    }

    // Finalize text box drawing
    const dt = builderStore.drawingTextBox;
    if (dt) {
      const bx = s(Math.min(dt.startX, dt.currentX));
      const by = s(Math.min(dt.startY, dt.currentY));
      const bw = Math.abs(dt.currentX - dt.startX);
      const bh = Math.abs(dt.currentY - dt.startY);
      if (bw >= 20 && bh >= 20) {
        const id = `tb-${Date.now()}`;
        builderStore.addTextBox({ id, x: bx, y: by, width: bw, height: bh, content: '' });
        builderStore.setEditingTextBox(id);
      }
      builderStore.setDrawingTextBox(null);
      builderStore.setTextBoxMode(false);
      return;
    }

    // Finalize deco box drawing
    const dd = builderStore.drawingDecoBox;
    if (dd) {
      const bx = s(Math.min(dd.startX, dd.currentX));
      const by = s(Math.min(dd.startY, dd.currentY));
      const bw = Math.abs(dd.currentX - dd.startX);
      const bh = Math.abs(dd.currentY - dd.startY);
      if (bw >= 20 && bh >= 20) {
        const id = `db-${Date.now()}`;
        builderStore.addDecoBox({ id, x: bx, y: by, width: bw, height: bh });
      }
      builderStore.setDrawingDecoBox(null);
      builderStore.setDecoBoxMode(false);
      return;
    }
    setDragMode('none');
  }, [builderStore, s, canvasWidth, draggingGuide, setDraggingGuide, removeHorizontalGuide, removeVerticalGuide]);

  // Delete selected elements with Delete or Backspace key, copy/paste with Ctrl+C/V
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input/textarea
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      // Zoom in/out with Shift+ / Shift-
      if (e.shiftKey && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        setZoom(useUiStore.getState().zoom + 0.1);
        return;
      }
      if (e.shiftKey && (e.key === '_' || e.key === '-')) {
        e.preventDefault();
        setZoom(useUiStore.getState().zoom - 0.1);
        return;
      }

      const store = useBuilderStore.getState();
      const mod = e.metaKey || e.ctrlKey;

      // Undo
      if (mod && !e.shiftKey && e.key === 'z') {
        store.undo();
        e.preventDefault();
        return;
      }

      // Redo
      if (mod && e.shiftKey && e.key === 'z') {
        store.redo();
        e.preventDefault();
        return;
      }

      // Copy
      if (mod && e.key === 'c') {
        store.copySelectedElement();
        e.preventDefault();
        return;
      }

      // Paste
      if (mod && e.key === 'v') {
        store.pasteElement();
        e.preventDefault();
        return;
      }

      if (e.key !== 'Delete' && e.key !== 'Backspace') return;

      if (store.selectedFreeDrawElement) {
        store.removeFreeDrawElement(store.selectedFreeDrawElement);
        store.setSelectedFreeDrawElement(null);
        e.preventDefault();
      } else if (store.selectedDecoBox) {
        store.removeDecoBox(store.selectedDecoBox);
        store.setSelectedDecoBox(null);
        e.preventDefault();
      } else if (store.selectedTextBox) {
        store.removeTextBox(store.selectedTextBox);
        store.setSelectedTextBox(null);
        e.preventDefault();
      } else if (store.selected) {
        store.setSelected(false);
        store.setBoxDrawn(false);
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const cursorColor = encodeURIComponent(config.borderColor);
  const greenCross = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cline x1='12' y1='2' x2='12' y2='22' stroke='${cursorColor}' stroke-width='2' stroke-linecap='round'/%3E%3Cline x1='2' y1='12' x2='22' y2='12' stroke='${cursorColor}' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") 12 12, crosshair`;
  const greenCrossSmall = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cline x1='8' y1='2' x2='8' y2='14' stroke='${cursorColor}' stroke-width='2' stroke-linecap='round'/%3E%3Cline x1='2' y1='8' x2='14' y2='8' stroke='${cursorColor}' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") 8 8, crosshair`;

  const cursor = draggingGuide
    ? (draggingGuide.axis === 'h' ? 'row-resize' : 'col-resize')
    : needsDrawing || builderStore.drawingBox || builderStore.textBoxMode || builderStore.drawingTextBox || builderStore.decoBoxMode || builderStore.drawingDecoBox ? 'crosshair' : dragMode === 'move' ? greenCrossSmall : dragMode === 'resize' ? 'crosshair' : selected ? greenCross : 'default';

  return (
    <div className={styles.canvasOuter}>
      <span className={styles.zoomBadge}>{Math.round(zoom * 100)}%</span>
    <div className={styles.canvasWrapper}>
      <div
        id="export-canvas"
        className={styles.canvas}
        style={{
          width: `min(75cqw, calc(100cqh * ${canvasWidth / canvasHeight}))`,
          aspectRatio: `${canvasWidth} / ${canvasHeight}`,
          zoom,
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          preserveAspectRatio="xMidYMid meet"
          xmlns="http://www.w3.org/2000/svg"
          className={styles.canvasSvg}
          style={{ background: '#FFFFFF', cursor, aspectRatio: `${canvasWidth} / ${canvasHeight}` }}
          onDoubleClick={handleDoubleClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <SvgDefs />

          {/* Square gridlines */}
          {showGrid && (
            <g data-export-ignore="true">
              <defs>
                <pattern id="canvas-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#E0E0E0" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width={canvasWidth} height={canvasHeight} fill="url(#canvas-grid)" />
            </g>
          )}

          <g
            className={styles.canvasContent}
            data-canvas-content="true"
            transform={`translate(${panX}, ${panY})`}
          >
            <SvgGuides />
            {builderStore.boxDrawn && <SvgBuilderBox config={config} selected={selected} />}
            <DecoBoxLayer />
            <DecoBoxDrawingPreview />
            {builderStore.drawingBox && (() => {
              const { startX, startY, currentX, currentY } = builderStore.drawingBox;
              const rx = Math.min(startX, currentX);
              const ry = Math.min(startY, currentY);
              const rw = Math.abs(currentX - startX);
              const rh = Math.abs(currentY - startY);
              return (
                <rect
                  x={rx} y={ry} width={rw} height={rh}
                  fill="rgba(255,255,255,0.5)"
                  stroke={config.borderColor}
                  strokeWidth={2}
                  strokeDasharray="8 4"
                  data-interactive="true"
                  data-export-ignore="true"
                  style={{ pointerEvents: 'none' }}
                />
              );
            })()}
          </g>
          <g data-export-ignore="true">
            <SvgRulers
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              onRulerDragStart={handleRulerDragStart}
            />
          </g>
        </svg>
      </div>
    </div>
    </div>
  );
};
