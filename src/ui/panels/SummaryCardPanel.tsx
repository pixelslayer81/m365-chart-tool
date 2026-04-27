import { type FC, useCallback, useState } from 'react';
import type { SummaryCardConfig } from '@data/models/summary-card.types.ts';
import { SEMANTIC, GREEN } from '@tokens/colors.ts';
import styles from './SummaryCardPanel.module.css';

interface SummaryCardPanelProps {
  cards: SummaryCardConfig[];
  onAddCard: (card: SummaryCardConfig) => void;
  onRemoveCard: (id: string) => void;
  onUpdateCard: (id: string, updates: Partial<SummaryCardConfig>) => void;
}

export const SummaryCardPanel: FC<SummaryCardPanelProps> = ({
  cards,
  onAddCard,
  onRemoveCard,
  onUpdateCard,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = cards.find((c) => c.id === selectedId);

  const handleAdd = useCallback(() => {
    const id = `card-${Date.now()}`;
    onAddCard({
      id,
      title: 'New Metric',
      valueCell: 'B6',
      formattedValue: '$0',
      prefix: '$',
      trend: 'up',
      trendValue: '+0%',
      accentColor: GREEN[600],
      x: 0,
      y: 0,
      width: 160,
      height: 100,
    });
    setSelectedId(id);
  }, [onAddCard]);

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Summary Cards</h3>

      <div className={styles.cardList}>
        {cards.map((card) => (
          <div
            key={card.id}
            className={`${styles.cardItem} ${card.id === selectedId ? styles.active : ''}`}
            onClick={() => setSelectedId(card.id)}
          >
            <span>{card.title}</span>
            <button
              className={styles.removeBtn}
              onClick={(e) => { e.stopPropagation(); onRemoveCard(card.id); }}
            >
              &times;
            </button>
          </div>
        ))}
        <button className={styles.addBtn} onClick={handleAdd}>
          + Add Card
        </button>
      </div>

      {selected && (
        <div className={styles.config}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Title</label>
            <input
              className={styles.input}
              value={selected.title}
              onChange={(e) => onUpdateCard(selected.id, { title: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Value Cell</label>
            <input
              className={styles.input}
              value={selected.valueCell}
              onChange={(e) => onUpdateCard(selected.id, { valueCell: e.target.value })}
              placeholder="e.g. B6"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Prefix</label>
            <input
              className={styles.input}
              value={selected.prefix || ''}
              onChange={(e) => onUpdateCard(selected.id, { prefix: e.target.value })}
              placeholder="e.g. $"
            />
          </div>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Trend</label>
            <select
              className={styles.input}
              value={selected.trend || 'neutral'}
              onChange={(e) => onUpdateCard(selected.id, { trend: e.target.value as 'up' | 'down' | 'neutral' })}
            >
              <option value="up">Up</option>
              <option value="down">Down</option>
              <option value="neutral">Neutral</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};
