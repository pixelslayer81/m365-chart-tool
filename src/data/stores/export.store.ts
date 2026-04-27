import { create } from 'zustand';
import type { ExportFormat, ExportOptions, ExportState, ResolutionPreset } from '@data/models/export.types.ts';
import { useUiStore } from '@data/stores/ui.store.ts';

const RESOLUTION_WIDTHS: Record<Exclude<ResolutionPreset, 'auto'>, number> = {
  '1k': 1024,
  '2k': 2048,
  '4k': 3840,
  '6k': 6144,
  '8k': 7680,
};

function computeDimensions(preset: Exclude<ResolutionPreset, 'auto'>): { width: number; height: number } {
  const { canvasWidth, canvasHeight } = useUiStore.getState();
  const w = RESOLUTION_WIDTHS[preset];
  const h = Math.round(w * (canvasHeight / canvasWidth));
  return { width: w, height: h };
}

interface ExportActions {
  setFormat: (format: ExportFormat) => void;
  setScale: (scale: number) => void;
  setBackgroundColor: (color: string) => void;
  setIncludeTitle: (include: boolean) => void;
  setFileName: (name: string) => void;
  setResolutionPreset: (preset: ResolutionPreset) => void;
  setExporting: (exporting: boolean) => void;
  markExported: () => void;
}

type ExportStore = ExportState & ExportActions;

export const useExportStore = create<ExportStore>((set) => ({
  isExporting: false,
  lastExportTime: undefined,
  options: {
    format: 'svg',
    scale: 2,
    backgroundColor: '#FFFFFF',
    includeTitle: true,
    fileName: 'spreadsheet-graphic',
    resolutionPreset: 'auto',
  },

  setFormat: (format) => set((s) => ({ options: { ...s.options, format } })),
  setScale: (scale) => set((s) => ({ options: { ...s.options, scale } })),
  setBackgroundColor: (color) => set((s) => ({ options: { ...s.options, backgroundColor: color } })),
  setIncludeTitle: (include) => set((s) => ({ options: { ...s.options, includeTitle: include } })),
  setFileName: (name) => set((s) => ({ options: { ...s.options, fileName: name } })),
  setResolutionPreset: (preset) => {
    if (preset === 'auto') {
      set((s) => ({ options: { ...s.options, resolutionPreset: preset, width: undefined, height: undefined } }));
    } else {
      const dims = computeDimensions(preset);
      set((s) => ({ options: { ...s.options, resolutionPreset: preset, width: dims.width, height: dims.height } }));
    }
  },
  setExporting: (isExporting) => set({ isExporting }),
  markExported: () => set({ isExporting: false, lastExportTime: Date.now() }),
}));
