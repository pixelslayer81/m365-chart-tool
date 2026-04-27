import type { ChartConfig } from '@data/models/chart.types.ts';
import { GREEN, CHART_FILLS } from '@tokens/colors.ts';

export const sampleBarChart: ChartConfig = {
  id: 'chart-1',
  type: 'bar',
  title: 'Quarterly Sales by Region',
  categoryRange: 'A2:A5',
  series: [
    { id: 's1', label: 'Q1', dataRange: 'B2:B5', color: CHART_FILLS[0] },
    { id: 's2', label: 'Q2', dataRange: 'C2:C5', color: CHART_FILLS[1] },
    { id: 's3', label: 'Q3', dataRange: 'D2:D5', color: CHART_FILLS[2] },
    { id: 's4', label: 'Q4', dataRange: 'E2:E5', color: CHART_FILLS[3] },
  ],
  xAxis: { label: 'Region' },
  yAxis: { label: 'Sales ($)', tickCount: 5 },
  showLegend: true,
  showGridLines: true,
  showValues: false,
  width: 500,
  height: 340,
  x: 0,
  y: 240,
};

export const sampleLineChart: ChartConfig = {
  id: 'chart-2',
  type: 'line',
  title: 'Sales Trend by Quarter',
  categoryRange: 'B1:E1',
  series: [
    { id: 's1', label: 'North', dataRange: 'B2:E2', color: CHART_FILLS[0] },
    { id: 's2', label: 'South', dataRange: 'B3:E3', color: CHART_FILLS[1] },
    { id: 's3', label: 'East', dataRange: 'B4:E4', color: CHART_FILLS[2] },
    { id: 's4', label: 'West', dataRange: 'B5:E5', color: CHART_FILLS[3] },
  ],
  xAxis: { label: 'Quarter' },
  yAxis: { label: 'Sales ($)', tickCount: 5 },
  showLegend: true,
  showGridLines: true,
  showValues: false,
  width: 500,
  height: 340,
  x: 520,
  y: 240,
};

export const samplePieChart: ChartConfig = {
  id: 'chart-3',
  type: 'pie',
  title: 'Total Sales by Region',
  categoryRange: 'A2:A5',
  series: [
    { id: 's1', label: 'Total', dataRange: 'F2:F5' },
  ],
  xAxis: { label: '' },
  yAxis: { label: '' },
  showLegend: true,
  showGridLines: false,
  showValues: true,
  width: 340,
  height: 340,
  x: 1040,
  y: 240,
};

export const defaultCharts: ChartConfig[] = [sampleBarChart, sampleLineChart, samplePieChart];
