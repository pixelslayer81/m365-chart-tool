import { type FC, useState, useCallback, useRef } from 'react';
import type { FreeDrawElement } from '@data/models/builder.types.ts';
import { useBuilderStore } from '@data/stores/builder.store.ts';
import { useUiStore } from '@data/stores/ui.store.ts';

interface SvgFreeDrawChartProps {
  width: number;
  height: number;
  elements: FreeDrawElement[];
}

/* ── Geometry helpers ───────────────────────────────── */

interface Bounds { x: number; y: number; w: number; h: number }

function getElementBounds(el: FreeDrawElement): Bounds {
  switch (el.type) {
    case 'rect':
      return { x: el.x, y: el.y, w: el.width, h: el.height };
    case 'circle':
    case 'triangle':
      return { x: el.cx - el.r, y: el.cy - el.r, w: el.r * 2, h: el.r * 2 };
    case 'line': {
      const x = Math.min(el.x1, el.x2);
      const y = Math.min(el.y1, el.y2);
      return { x, y, w: Math.max(Math.abs(el.x2 - el.x1), 4), h: Math.max(Math.abs(el.y2 - el.y1), 4) };
    }
    case 'path': {
      const nums = el.d.match(/[\d.-]+/g)?.map(Number) || [];
      if (nums.length < 2) return { x: 0, y: 0, w: 0, h: 0 };
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let i = 0; i < nums.length; i += 2) {
        minX = Math.min(minX, nums[i]);
        maxX = Math.max(maxX, nums[i]);
        if (i + 1 < nums.length) {
          minY = Math.min(minY, nums[i + 1]);
          maxY = Math.max(maxY, nums[i + 1]);
        }
      }
      return { x: minX, y: minY, w: Math.max(maxX - minX, 4), h: Math.max(maxY - minY, 4) };
    }
  }
}

function isPointInBounds(px: number, py: number, b: Bounds, pad = 6): boolean {
  return px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.h + pad;
}

type Corner = 'tl' | 'tr' | 'bl' | 'br';
const HANDLE_SIZE = 7;

function hitTestHandles(px: number, py: number, b: Bounds): Corner | null {
  const hs = HANDLE_SIZE;
  const corners: [Corner, number, number][] = [
    ['tl', b.x, b.y],
    ['tr', b.x + b.w, b.y],
    ['bl', b.x, b.y + b.h],
    ['br', b.x + b.w, b.y + b.h],
  ];
  for (const [corner, cx, cy] of corners) {
    if (Math.abs(px - cx) <= hs && Math.abs(py - cy) <= hs) return corner;
  }
  return null;
}

function moveElement(el: FreeDrawElement, dx: number, dy: number): FreeDrawElement {
  switch (el.type) {
    case 'rect':
      return { ...el, x: el.x + dx, y: el.y + dy };
    case 'circle':
    case 'triangle':
      return { ...el, cx: el.cx + dx, cy: el.cy + dy };
    case 'line':
      return { ...el, x1: el.x1 + dx, y1: el.y1 + dy, x2: el.x2 + dx, y2: el.y2 + dy };
    case 'path': {
      const newD = el.d.replace(/([ML])\s*([\d.-]+),([\d.-]+)/g, (_, cmd, xStr, yStr) =>
        `${cmd}${(parseFloat(xStr) + dx).toFixed(1)},${(parseFloat(yStr) + dy).toFixed(1)}`
      );
      return { ...el, d: newD };
    }
  }
}

function scaleElementToBounds(el: FreeDrawElement, old: Bounds, next: Bounds): FreeDrawElement {
  if (old.w === 0 || old.h === 0) return el;
  const sx = next.w / old.w;
  const sy = next.h / old.h;
  const mapX = (x: number) => next.x + (x - old.x) * sx;
  const mapY = (y: number) => next.y + (y - old.y) * sy;

  switch (el.type) {
    case 'rect':
      return { ...el, x: mapX(el.x), y: mapY(el.y), width: el.width * sx, height: el.height * sy };
    case 'circle':
    case 'triangle': {
      const us = Math.min(sx, sy);
      return { ...el, cx: mapX(el.cx), cy: mapY(el.cy), r: Math.max(3, el.r * us) };
    }
    case 'line':
      return { ...el, x1: mapX(el.x1), y1: mapY(el.y1), x2: mapX(el.x2), y2: mapY(el.y2) };
    case 'path': {
      const newD = el.d.replace(/([ML])\s*([\d.-]+),([\d.-]+)/g, (_, cmd, xStr, yStr) =>
        `${cmd}${mapX(parseFloat(xStr)).toFixed(1)},${mapY(parseFloat(yStr)).toFixed(1)}`
      );
      return { ...el, d: newD };
    }
  }
}

function computeScaledBounds(orig: Bounds, corner: Corner, dx: number, dy: number): Bounds {
  let { x, y, w, h } = orig;
  switch (corner) {
    case 'br': w = Math.max(8, w + dx); h = Math.max(8, h + dy); break;
    case 'bl': { const nw = Math.max(8, w - dx); x = x + w - nw; w = nw; h = Math.max(8, h + dy); break; }
    case 'tr': { const nh = Math.max(8, h - dy); y = y + h - nh; h = nh; w = Math.max(8, w + dx); break; }
    case 'tl': { const nw = Math.max(8, w - dx); const nh = Math.max(8, h - dy); x = x + w - nw; y = y + h - nh; w = nw; h = nh; break; }
  }
  return { x, y, w, h };
}

/* ── Single element renderer ────────────────────────── */

const FreeDrawElementRenderer: FC<{ element: FreeDrawElement }> = ({ element }) => {
  switch (element.type) {
    case 'path':
      return (
        <path d={element.d} stroke={element.color} strokeWidth={element.strokeWidth}
          fill="none" strokeLinecap="round" strokeLinejoin="round" />
      );
    case 'line':
      return (
        <line x1={element.x1} y1={element.y1} x2={element.x2} y2={element.y2}
          stroke={element.color} strokeWidth={element.strokeWidth} strokeLinecap="round" />
      );
    case 'rect':
      return (
        <rect x={element.x} y={element.y} width={element.width} height={element.height}
          stroke={element.color} strokeWidth={element.strokeWidth}
          fill={element.filled ? (element.fillColor || element.color) : 'none'} fillOpacity={element.filled ? 0.2 : 0} />
      );
    case 'circle':
      return (
        <circle cx={element.cx} cy={element.cy} r={element.r}
          stroke={element.color} strokeWidth={element.strokeWidth}
          fill={element.filled ? (element.fillColor || element.color) : 'none'} fillOpacity={element.filled ? 0.2 : 0} />
      );
    case 'triangle': {
      const { cx, cy, r, color, strokeWidth, filled, fillColor } = element;
      const points = `${cx},${cy - r} ${cx - r * Math.cos(Math.PI / 6)},${cy + r * Math.sin(Math.PI / 6)} ${cx + r * Math.cos(Math.PI / 6)},${cy + r * Math.sin(Math.PI / 6)}`;
      return (
        <polygon points={points} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round"
          fill={filled ? (fillColor || color) : 'none'} fillOpacity={filled ? 0.2 : 0} />
      );
    }
    default:
      return null;
  }
};

/* ── Live preview for shape being drawn ─────────────── */

interface DrawPreview {
  tool: 'pencil' | 'line' | 'rect' | 'circle' | 'triangle';
  startX: number; startY: number; currentX: number; currentY: number;
  pathD: string; color: string; fillColor: string; strokeWidth: number; filled: boolean;
}

const DrawPreviewRenderer: FC<{ preview: DrawPreview }> = ({ preview }) => {
  const { tool, startX, startY, currentX, currentY, pathD, color, fillColor, strokeWidth, filled } = preview;
  const fc = filled ? fillColor : 'none';
  const fo = filled ? 0.2 : 0;
  switch (tool) {
    case 'pencil':
      return pathD ? <path d={pathD} stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.7} /> : null;
    case 'line':
      return <line x1={startX} y1={startY} x2={currentX} y2={currentY} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" opacity={0.7} />;
    case 'rect': {
      const rx = Math.min(startX, currentX), ry = Math.min(startY, currentY);
      return <rect x={rx} y={ry} width={Math.abs(currentX - startX)} height={Math.abs(currentY - startY)} stroke={color} strokeWidth={strokeWidth} fill={fc} fillOpacity={fo} opacity={0.7} />;
    }
    case 'circle': {
      const r = Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2);
      return <circle cx={startX} cy={startY} r={r} stroke={color} strokeWidth={strokeWidth} fill={fc} fillOpacity={fo} opacity={0.7} />;
    }
    case 'triangle': {
      const r = Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2);
      const points = `${startX},${startY - r} ${startX - r * Math.cos(Math.PI / 6)},${startY + r * Math.sin(Math.PI / 6)} ${startX + r * Math.cos(Math.PI / 6)},${startY + r * Math.sin(Math.PI / 6)}`;
      return <polygon points={points} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" fill={fc} fillOpacity={fo} opacity={0.7} />;
    }
    default: return null;
  }
};

/* ── Interaction layer ──────────────────────────────── */

interface DragState {
  mode: 'move' | 'scale';
  startX: number;
  startY: number;
  origBounds: Bounds;
  origElement: FreeDrawElement;
  corner?: Corner;
}

const FreeDrawInteractionLayer: FC<{ width: number; height: number; boxX: number; boxY: number }> = ({
  width, height, boxX, boxY,
}) => {
  const store = useBuilderStore();
  const [preview, setPreview] = useState<DrawPreview | null>(null);
  const drawingRef = useRef(false);
  const dragRef = useRef<DragState | null>(null);

  const getLocalCoords = useCallback((e: React.MouseEvent) => {
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (!svg) return { lx: 0, ly: 0 };
    const rect = svg.getBoundingClientRect();
    const { zoom, panX, panY, canvasWidth, snapToGrid, gridSize } = useUiStore.getState();
    const ds = canvasWidth / rect.width;
    const rawX = (e.clientX - rect.left) * ds / zoom - panX / zoom - boxX;
    const rawY = (e.clientY - rect.top) * ds / zoom - panY / zoom - boxY;
    const snap = (v: number) => snapToGrid ? Math.round(v / gridSize) * gridSize : v;
    return { lx: snap(rawX), ly: snap(rawY) };
  }, [boxX, boxY]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const { lx, ly } = getLocalCoords(e);
    const { freeDrawTool, selectedFreeDrawElement, config: { freeDrawElements } } = useBuilderStore.getState();

    /* ── Select mode ─────────────────── */
    if (freeDrawTool === 'select') {
      // Check resize handles on selected element
      if (selectedFreeDrawElement) {
        const selEl = freeDrawElements.find((el) => el.id === selectedFreeDrawElement);
        if (selEl) {
          const bounds = getElementBounds(selEl);
          const corner = hitTestHandles(lx, ly, bounds);
          if (corner) {
            dragRef.current = { mode: 'scale', startX: lx, startY: ly, origBounds: bounds, origElement: structuredClone(selEl), corner };
            return;
          }
          // Check if clicking inside selected element for move
          if (isPointInBounds(lx, ly, bounds)) {
            dragRef.current = { mode: 'move', startX: lx, startY: ly, origBounds: bounds, origElement: structuredClone(selEl) };
            return;
          }
        }
      }
      // Hit-test all elements (top-most first)
      for (let i = freeDrawElements.length - 1; i >= 0; i--) {
        const el = freeDrawElements[i];
        if (isPointInBounds(lx, ly, getElementBounds(el))) {
          store.setSelectedFreeDrawElement(el.id);
          const bounds = getElementBounds(el);
          dragRef.current = { mode: 'move', startX: lx, startY: ly, origBounds: bounds, origElement: structuredClone(el) };
          return;
        }
      }
      store.setSelectedFreeDrawElement(null);
      return;
    }

    /* ── Draw mode ───────────────────── */
    drawingRef.current = true;
    store.setFreeDrawing(true);
    const { freeDrawColor, freeDrawFillColor, freeDrawStrokeWidth, freeDrawFilled } = useBuilderStore.getState();
    const pathD = freeDrawTool === 'pencil' ? `M${lx.toFixed(1)},${ly.toFixed(1)}` : '';
    setPreview({ tool: freeDrawTool, startX: lx, startY: ly, currentX: lx, currentY: ly, pathD, color: freeDrawColor, fillColor: freeDrawFillColor, strokeWidth: freeDrawStrokeWidth, filled: freeDrawFilled });
  }, [getLocalCoords, store]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const { lx, ly } = getLocalCoords(e);

    /* ── Drag (move / scale) ─────────── */
    if (dragRef.current) {
      const { mode, startX, startY, origBounds, origElement, corner } = dragRef.current;
      const dx = lx - startX;
      const dy = ly - startY;
      if (mode === 'move') {
        const moved = moveElement(origElement, dx, dy);
        store.updateFreeDrawElement(origElement.id, moved);
      } else if (mode === 'scale' && corner) {
        const newBounds = computeScaledBounds(origBounds, corner, dx, dy);
        const scaled = scaleElementToBounds(origElement, origBounds, newBounds);
        store.updateFreeDrawElement(origElement.id, scaled);
      }
      return;
    }

    /* ── Drawing ─────────────────────── */
    if (!drawingRef.current || !preview) return;
    setPreview((prev) => {
      if (!prev) return prev;
      if (prev.tool === 'pencil') {
        return { ...prev, currentX: lx, currentY: ly, pathD: prev.pathD + ` L${lx.toFixed(1)},${ly.toFixed(1)}` };
      }
      return { ...prev, currentX: lx, currentY: ly };
    });
  }, [preview, getLocalCoords, store]);

  const handleMouseUp = useCallback(() => {
    /* ── End drag ────────────────────── */
    if (dragRef.current) {
      dragRef.current = null;
      return;
    }

    /* ── End drawing ─────────────────── */
    if (!drawingRef.current || !preview) return;
    drawingRef.current = false;
    store.setFreeDrawing(false);

    const id = `fd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const { tool, startX, startY, currentX, currentY, pathD, color, fillColor, strokeWidth, filled } = preview;

    switch (tool) {
      case 'pencil':
        if (pathD.length > 10) store.addFreeDrawElement({ type: 'path', id, d: pathD, color, strokeWidth });
        break;
      case 'line': {
        if (Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2) > 3)
          store.addFreeDrawElement({ type: 'line', id, x1: startX, y1: startY, x2: currentX, y2: currentY, color, strokeWidth });
        break;
      }
      case 'rect': {
        const rw = Math.abs(currentX - startX), rh = Math.abs(currentY - startY);
        if (rw > 3 && rh > 3)
          store.addFreeDrawElement({ type: 'rect', id, x: Math.min(startX, currentX), y: Math.min(startY, currentY), width: rw, height: rh, color, strokeWidth, filled, fillColor });
        break;
      }
      case 'circle': {
        const r = Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2);
        if (r > 3) store.addFreeDrawElement({ type: 'circle', id, cx: startX, cy: startY, r, color, strokeWidth, filled, fillColor });
        break;
      }
      case 'triangle': {
        const r = Math.sqrt((currentX - startX) ** 2 + (currentY - startY) ** 2);
        if (r > 3) store.addFreeDrawElement({ type: 'triangle', id, cx: startX, cy: startY, r, color, strokeWidth, filled, fillColor });
        break;
      }
    }
    setPreview(null);
  }, [preview, store]);

  const { freeDrawTool, selectedFreeDrawElement, config: { freeDrawElements } } = store;
  const isSelect = freeDrawTool === 'select';

  // Compute selection overlay
  let selBounds: Bounds | null = null;
  if (isSelect && selectedFreeDrawElement) {
    const selEl = freeDrawElements.find((el) => el.id === selectedFreeDrawElement);
    if (selEl) selBounds = getElementBounds(selEl);
  }

  const hs = HANDLE_SIZE;

  return (
    <g id="FreeDraw-Interaction">
      {preview && <DrawPreviewRenderer preview={preview} />}

      {/* Selection overlay */}
      {selBounds && (
        <g style={{ pointerEvents: 'none' }} data-export-ignore="true">
          <rect x={selBounds.x - 3} y={selBounds.y - 3} width={selBounds.w + 6} height={selBounds.h + 6}
            fill="none" stroke="#3B82F6" strokeWidth={1.5} strokeDasharray="6 3" />
          <rect x={selBounds.x - hs / 2} y={selBounds.y - hs / 2} width={hs} height={hs} fill="#3B82F6" />
          <rect x={selBounds.x + selBounds.w - hs / 2} y={selBounds.y - hs / 2} width={hs} height={hs} fill="#3B82F6" />
          <rect x={selBounds.x - hs / 2} y={selBounds.y + selBounds.h - hs / 2} width={hs} height={hs} fill="#3B82F6" />
          <rect x={selBounds.x + selBounds.w - hs / 2} y={selBounds.y + selBounds.h - hs / 2} width={hs} height={hs} fill="#3B82F6" />
        </g>
      )}

      {/* Transparent interaction overlay — always on top */}
      <rect
        x={0} y={0} width={width} height={height}
        fill="transparent"
        style={{ cursor: isSelect ? 'default' : 'crosshair' }}
        data-interactive="true"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </g>
  );
};

/* ── Main component ─────────────────────────────────── */

export const SvgFreeDrawChart: FC<SvgFreeDrawChartProps> = ({ width, height, elements }) => {
  const config = useBuilderStore((s) => s.config);

  return (
    <g id="FreeDraw-Chart">
      <g id="FreeDraw-Elements">
        {elements.map((el) => (
          <FreeDrawElementRenderer key={el.id} element={el} />
        ))}
      </g>
      <FreeDrawInteractionLayer width={width} height={height} boxX={config.x} boxY={config.y} />
    </g>
  );
};
