import { type FC, useCallback } from 'react';
import { useChartStore } from '@data/stores/chart.store.ts';
import { ChartTypePicker } from '@ui/components/ChartTypePicker.tsx';
import { ToggleSwitch } from '@ui/components/ToggleSwitch.tsx';
import type { ChartType } from '@data/models/chart.types.ts';
import styles from './ChartConfigPanel.module.css';

export const ChartConfigPanel: FC = () => {
  const { charts, activeChartId, setActiveChart, updateChart, removeChart, addChart } = useChartStore();

  const activeChart = charts.find((c) => c.id === activeChartId);

  const handleTypeChange = useCallback(
    (type: ChartType) => {
      if (activeChartId) updateChart(activeChartId, { type });
    },
    [activeChartId, updateChart]
  );

  const handleAddChart = useCallback(() => {
    const id = `chart-${Date.now()}`;
    addChart({
      id,
      type: 'bar',
      title: 'New Chart',
      categoryRange: 'A2:A5',
      series: [{ id: 's1', label: 'Series 1', dataRange: 'B2:B5' }],
      xAxis: { label: '' },
      yAxis: { label: '' },
      showLegend: true,
      showGridLines: true,
      showValues: false,
      width: 500,
      height: 340,
      x: 0,
      y: 300,
    });
    setActiveChart(id);
  }, [addChart, setActiveChart]);

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Charts</h3>

      {/* Chart list */}
      <div className={styles.chartList}>
        {charts.map((chart) => (
          <div
            key={chart.id}
            className={`${styles.chartItem} ${chart.id === activeChartId ? styles.active : ''}`}
            onClick={() => setActiveChart(chart.id)}
          >
            <span className={styles.chartLabel}>{chart.title}</span>
            <button
              className={styles.removeBtn}
              onClick={(e) => { e.stopPropagation(); removeChart(chart.id); }}
              title="Remove chart"
            >
              &times;
            </button>
          </div>
        ))}
        <button className={styles.addBtn} onClick={handleAddChart}>
          + Add Chart
        </button>
      </div>

      {/* Active chart config */}
      {activeChart && (
        <div className={styles.config}>
          <div className={styles.field}>
            <label className={styles.fieldLabel}>Title</label>
            <input
              className={styles.input}
              value={activeChart.title}
              onChange={(e) => updateChart(activeChart.id, { title: e.target.value })}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Type</label>
            <ChartTypePicker selected={activeChart.type} onChange={handleTypeChange} />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Category Range</label>
            <input
              className={styles.input}
              value={activeChart.categoryRange}
              onChange={(e) => updateChart(activeChart.id, { categoryRange: e.target.value })}
              placeholder="e.g. A2:A5"
            />
          </div>

          <div className={styles.toggles}>
            <ToggleSwitch
              checked={activeChart.showLegend}
              onChange={(v) => updateChart(activeChart.id, { showLegend: v })}
              label="Legend"
            />
            <ToggleSwitch
              checked={activeChart.showGridLines}
              onChange={(v) => updateChart(activeChart.id, { showGridLines: v })}
              label="Grid Lines"
            />
            <ToggleSwitch
              checked={activeChart.showValues}
              onChange={(v) => updateChart(activeChart.id, { showValues: v })}
              label="Values"
            />
          </div>
        </div>
      )}
    </div>
  );
};
