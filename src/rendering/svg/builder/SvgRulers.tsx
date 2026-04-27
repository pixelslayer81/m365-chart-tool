import { type FC, useMemo } from 'react';
import { useUiStore } from '@data/stores/ui.store.ts';
import { useBuilderStore } from '@data/stores/builder.store.ts';

const RULER_SIZE = 20;

interface SvgRulersProps {
  canvasWidth: number;
  canvasHeight: number;
  onRulerDragStart: (axis: 'h' | 'v', e: React.MouseEvent) => void;
}

export const SvgRulers: FC<SvgRulersProps> = ({ canvasWidth, canvasHeight, onRulerDragStart }) => {
  const { showGuides, zoom, panX, panY } = useUiStore();
  const rulerColor = useBuilderStore((s) => s.config.borderColor);

  const hTicks = useMemo(() => {
    const ticks: { pos: number; label: string | null; size: 's' | 'm' | 'l' }[] = [];
    const startCanvas = Math.floor(-panX / zoom / 10) * 10;
    const endCanvas = Math.ceil((canvasWidth - panX) / zoom / 10) * 10;
    for (let c = startCanvas; c <= endCanvas; c += 10) {
      const screen = c * zoom + panX;
      if (screen < RULER_SIZE || screen > canvasWidth) continue;
      const size = c % 100 === 0 ? 'l' : c % 50 === 0 ? 'm' : 's';
      ticks.push({ pos: screen, label: size === 'l' ? String(c) : null, size });
    }
    return ticks;
  }, [zoom, panX, canvasWidth]);

  const vTicks = useMemo(() => {
    const ticks: { pos: number; label: string | null; size: 's' | 'm' | 'l' }[] = [];
    const startCanvas = Math.floor(-panY / zoom / 10) * 10;
    const endCanvas = Math.ceil((canvasHeight - panY) / zoom / 10) * 10;
    for (let c = startCanvas; c <= endCanvas; c += 10) {
      const screen = c * zoom + panY;
      if (screen < RULER_SIZE || screen > canvasHeight) continue;
      const size = c % 100 === 0 ? 'l' : c % 50 === 0 ? 'm' : 's';
      ticks.push({ pos: screen, label: size === 'l' ? String(c) : null, size });
    }
    return ticks;
  }, [zoom, panY, canvasHeight]);

  const tickHeight = { s: 4, m: 8, l: 12 };

  return (
    <g data-interactive="true">
      {/* Top ruler background */}
      <rect x={0} y={0} width={canvasWidth} height={RULER_SIZE}
        fill="rgba(245,245,245,0.95)" />
      {/* Left ruler background */}
      <rect x={0} y={0} width={RULER_SIZE} height={canvasHeight}
        fill="rgba(245,245,245,0.95)" />
      {/* Corner square */}
      <rect x={0} y={0} width={RULER_SIZE} height={RULER_SIZE}
        fill={rulerColor} opacity={0.95} />

      {/* Top ruler ticks */}
      {hTicks.map((t, i) => (
        <g key={`ht-${i}`}>
          <line
            x1={t.pos} y1={RULER_SIZE} x2={t.pos} y2={RULER_SIZE - tickHeight[t.size]}
            stroke={rulerColor} strokeWidth={0.5}
          />
          {t.label && (
            <text
              x={t.pos + 2} y={RULER_SIZE - tickHeight.l - 1}
              fontSize={8} fill={rulerColor} fontFamily="sans-serif"
              dominantBaseline="auto"
            >
              {t.label}
            </text>
          )}
        </g>
      ))}

      {/* Left ruler ticks */}
      {vTicks.map((t, i) => (
        <g key={`vt-${i}`}>
          <line
            x1={RULER_SIZE} y1={t.pos} x2={RULER_SIZE - tickHeight[t.size]} y2={t.pos}
            stroke={rulerColor} strokeWidth={0.5}
          />
          {t.label && (
            <text
              x={2} y={t.pos - 2}
              fontSize={8} fill={rulerColor} fontFamily="sans-serif"
            >
              {t.label}
            </text>
          )}
        </g>
      ))}

      {/* Drag hit areas — only active when guides are enabled */}
      {showGuides && (
        <>
          <rect
            x={RULER_SIZE} y={0} width={canvasWidth - RULER_SIZE} height={RULER_SIZE}
            fill="transparent"
            style={{ cursor: 'row-resize' }}
            onMouseDown={(e) => onRulerDragStart('h', e)}
          />
          <rect
            x={0} y={RULER_SIZE} width={RULER_SIZE} height={canvasHeight - RULER_SIZE}
            fill="transparent"
            style={{ cursor: 'col-resize' }}
            onMouseDown={(e) => onRulerDragStart('v', e)}
          />
        </>
      )}
    </g>
  );
};
