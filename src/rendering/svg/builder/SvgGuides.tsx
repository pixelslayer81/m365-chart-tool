import type { FC } from 'react';
import { useUiStore } from '@data/stores/ui.store.ts';
import { useBuilderStore } from '@data/stores/builder.store.ts';

export const SvgGuides: FC = () => {
  const { showGuides, horizontalGuides, verticalGuides, zoom } = useUiStore();
  const guideColor = useBuilderStore((s) => s.config.borderColor);

  if (!showGuides) return null;

  const strokeWidth = 0.5 / zoom;
  const hitWidth = 6 / zoom;
  const span = 10000;

  return (
    <g data-interactive="true" data-export-ignore="true">
      {horizontalGuides.map((y, i) => (
        <g key={`gh-${i}`}>
          <line
            x1={-span} y1={y} x2={span} y2={y}
            stroke={guideColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${4 / zoom} ${3 / zoom}`}
            pointerEvents="none"
          />
          <rect
            x={-span} y={y - hitWidth / 2}
            width={span * 2} height={hitWidth}
            fill="transparent"
            data-guide-h={i}
            style={{ cursor: 'row-resize' }}
          />
        </g>
      ))}
      {verticalGuides.map((x, i) => (
        <g key={`gv-${i}`}>
          <line
            x1={x} y1={-span} x2={x} y2={span}
            stroke={guideColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${4 / zoom} ${3 / zoom}`}
            pointerEvents="none"
          />
          <rect
            x={x - hitWidth / 2} y={-span}
            width={hitWidth} height={span * 2}
            fill="transparent"
            data-guide-v={i}
            style={{ cursor: 'col-resize' }}
          />
        </g>
      ))}
    </g>
  );
};
