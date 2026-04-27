export interface SummaryCardConfig {
  id: string;
  title: string;
  valueCell: string;          // Cell reference for value, e.g. "B7"
  formattedValue?: string;
  prefix?: string;            // e.g. "$"
  suffix?: string;            // e.g. "%"
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  accentColor?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CardGroupConfig {
  id: string;
  cards: SummaryCardConfig[];
  layout: 'horizontal' | 'vertical';
  gap: number;
  x: number;
  y: number;
}
