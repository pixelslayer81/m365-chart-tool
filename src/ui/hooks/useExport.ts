import { useCallback } from 'react';
import { useExportStore } from '@data/stores/export.store.ts';
import { exportSvg } from '@rendering/export/svg-export.ts';
import { exportPng } from '@rendering/export/png-export.ts';
import { exportFigmaSvg } from '@rendering/export/figma-svg-export.ts';

export function useExport() {
  const store = useExportStore();

  const doExport = useCallback(async () => {
    store.setExporting(true);
    try {
      const { format, scale, backgroundColor, fileName } = store.options;
      if (format === 'svg') {
        exportSvg(fileName);
      } else if (format === 'figma-svg') {
        exportFigmaSvg(fileName);
      } else if (format === 'glb' || format === 'obj') {
        const { export3D } = await import('@rendering/export/three-d-export.ts');
        await export3D(fileName || 'spreadsheet-graphic', format);
      } else {
        await exportPng(fileName, scale, backgroundColor);
      }
      store.markExported();
    } catch (err) {
      console.error('Export failed:', err);
      store.setExporting(false);
    }
  }, [store]);

  return { ...store, doExport };
}
