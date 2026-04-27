import { create } from 'zustand';
import type { ChartConfig, ChartType, SeriesConfig, AxisConfig } from '@data/models/chart.types.ts';

interface ChartActions {
  addChart: (config: ChartConfig) => void;
  removeChart: (id: string) => void;
  updateChart: (id: string, updates: Partial<ChartConfig>) => void;
  setChartType: (id: string, type: ChartType) => void;
  addSeries: (chartId: string, series: SeriesConfig) => void;
  removeSeries: (chartId: string, seriesId: string) => void;
  setActiveChart: (id: string | null) => void;
}

interface ChartStore extends ChartActions {
  charts: ChartConfig[];
  activeChartId: string | null;
}

export const useChartStore = create<ChartStore>((set, get) => ({
  charts: [],
  activeChartId: null,

  addChart: (config) => set((s) => ({ charts: [...s.charts, config] })),

  removeChart: (id) => set((s) => ({
    charts: s.charts.filter((c) => c.id !== id),
    activeChartId: s.activeChartId === id ? null : s.activeChartId,
  })),

  updateChart: (id, updates) => set((s) => ({
    charts: s.charts.map((c) => (c.id === id ? { ...c, ...updates } : c)),
  })),

  setChartType: (id, type) => set((s) => ({
    charts: s.charts.map((c) => (c.id === id ? { ...c, type } : c)),
  })),

  addSeries: (chartId, series) => set((s) => ({
    charts: s.charts.map((c) =>
      c.id === chartId ? { ...c, series: [...c.series, series] } : c
    ),
  })),

  removeSeries: (chartId, seriesId) => set((s) => ({
    charts: s.charts.map((c) =>
      c.id === chartId
        ? { ...c, series: c.series.filter((sr) => sr.id !== seriesId) }
        : c
    ),
  })),

  setActiveChart: (id) => set({ activeChartId: id }),
}));
