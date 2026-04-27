import { useCallback } from 'react';
import { useChartStore } from '@data/stores/chart.store.ts';
import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';
import { getCellIdsInRange } from '@utils/cell-address.ts';
import type { ChartConfig } from '@data/models/chart.types.ts';
import { CHART_FILLS } from '@tokens/colors.ts';

export function useChartConfig() {
  const chartStore = useChartStore();
  const cells = useSpreadsheetStore((s) => s.cells);

  /** Resolve a range string to an array of values from the spreadsheet */
  const resolveRange = useCallback(
    (range: string): (string | number)[] => {
      const ids = getCellIdsInRange(range);
      return ids.map((id) => {
        const cell = cells[id];
        return cell ? cell.computedValue : '';
      });
    },
    [cells]
  );

  /** Get resolved data for a chart */
  const getChartData = useCallback(
    (chart: ChartConfig) => {
      const categories = resolveRange(chart.categoryRange).map(String);
      const series = chart.series.map((s, i) => ({
        label: s.label,
        data: resolveRange(s.dataRange).map((v) => (typeof v === 'number' ? v : parseFloat(String(v)) || 0)),
        color: s.color || CHART_FILLS[i % CHART_FILLS.length],
      }));
      return { categories, series };
    },
    [resolveRange]
  );

  const createBarChart = useCallback(
    (title: string, categoryRange: string, dataRanges: { label: string; range: string }[]) => {
      const id = `chart-${Date.now()}`;
      const config: ChartConfig = {
        id,
        type: 'bar',
        title,
        categoryRange,
        series: dataRanges.map((d, i) => ({
          id: `s-${i}`,
          label: d.label,
          dataRange: d.range,
          color: CHART_FILLS[i % CHART_FILLS.length],
        })),
        xAxis: { label: '' },
        yAxis: { label: '' },
        showLegend: true,
        showGridLines: true,
        showValues: false,
        width: 500,
        height: 340,
        x: 0,
        y: 0,
      };
      chartStore.addChart(config);
      chartStore.setActiveChart(id);
      return id;
    },
    [chartStore]
  );

  return {
    ...chartStore,
    resolveRange,
    getChartData,
    createBarChart,
  };
}
