export type ChartType = 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter';

export interface SeriesConfig {
  id: string;
  label: string;
  dataRange: string;      // e.g. "B2:B6"
  color?: string;
}

export interface AxisConfig {
  label: string;
  min?: number;
  max?: number;
  tickCount?: number;
  format?: string;
}

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  categoryRange: string;    // e.g. "A2:A6" — x-axis labels
  series: SeriesConfig[];
  xAxis: AxisConfig;
  yAxis: AxisConfig;
  showLegend: boolean;
  showGridLines: boolean;
  showValues: boolean;
  width: number;
  height: number;
  x: number;              // Canvas position
  y: number;
}
