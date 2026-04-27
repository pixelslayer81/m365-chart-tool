import type { FC } from 'react';
import type { CardGroupConfig } from '@data/models/summary-card.types.ts';
import { SvgSummaryCard } from './SvgSummaryCard.tsx';

interface SvgCardGroupProps {
  config: CardGroupConfig;
}

export const SvgCardGroup: FC<SvgCardGroupProps> = ({ config }) => {
  const { cards, layout, gap, x, y } = config;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {cards.map((card, i) => {
        const offsetX = layout === 'horizontal' ? i * (card.width + gap) : 0;
        const offsetY = layout === 'vertical' ? i * (card.height + gap) : 0;
        return (
          <SvgSummaryCard
            key={card.id}
            config={{ ...card, x: offsetX, y: offsetY }}
          />
        );
      })}
    </g>
  );
};
