export type ExportFormat = 'svg' | 'png' | 'figma-svg' | 'glb' | 'obj';
export type ResolutionPreset = 'auto' | '1k' | '2k' | '4k' | '6k' | '8k';

export interface ExportOptions {
  format: ExportFormat;
  scale: number;            // 1x, 2x, 3x for PNG
  backgroundColor: string;
  includeTitle: boolean;
  width?: number;
  height?: number;
  fileName?: string;
  resolutionPreset: ResolutionPreset;
}

export interface ExportState {
  isExporting: boolean;
  lastExportTime?: number;
  options: ExportOptions;
}
