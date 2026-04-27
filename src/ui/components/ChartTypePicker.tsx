import type { FC, ReactNode } from 'react';
import type { ChartType } from '@data/models/chart.types.ts';
import styles from './ChartTypePicker.module.css';

const BarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="12" width="4" height="9" rx="1" /><rect x="10" y="6" width="4" height="15" rx="1" /><rect x="17" y="3" width="4" height="18" rx="1" />
  </svg>
);

const LineIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 17 9 11 13 15 21 7" /><polyline points="17 7 21 7 21 11" />
  </svg>
);

const PieIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-9-9" /><path d="M21 12H12V3" />
  </svg>
);

const DonutIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a10 10 0 1 0 10 10" /><path d="M12 12V2" /><path d="M12 12h10" /><circle cx="12" cy="12" r="4" />
  </svg>
);

const AreaIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 20 7 12l4 4 6-8 4 4v8H3z" />
  </svg>
);

const ScatterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <circle cx="7" cy="15" r="2" /><circle cx="12" cy="9" r="2" /><circle cx="17" cy="13" r="2" /><circle cx="9" cy="5" r="2" /><circle cx="16" cy="7" r="2" />
  </svg>
);

const CHART_TYPES: { type: ChartType; icon: ReactNode; label: string }[] = [
  { type: 'bar', icon: <BarIcon />, label: 'Bar' },
  { type: 'line', icon: <LineIcon />, label: 'Line' },
  { type: 'pie', icon: <PieIcon />, label: 'Pie' },
  { type: 'donut', icon: <DonutIcon />, label: 'Donut' },
  { type: 'area', icon: <AreaIcon />, label: 'Area' },
  { type: 'scatter', icon: <ScatterIcon />, label: 'Scatter' },
];

interface ChartTypePickerProps {
  selected: ChartType;
  onChange: (type: ChartType) => void;
}

export const ChartTypePicker: FC<ChartTypePickerProps> = ({ selected, onChange }) => (
  <div className={styles.grid}>
    {CHART_TYPES.map(({ type, icon, label }) => (
      <button
        key={type}
        className={`${styles.item} ${selected === type ? styles.selected : ''}`}
        onClick={() => onChange(type)}
        title={label}
      >
        <span className={styles.icon}>{icon}</span>
        <span className={styles.label}>{label}</span>
      </button>
    ))}
  </div>
);
