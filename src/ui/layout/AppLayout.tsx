import { type FC, useCallback, useState } from 'react';
import { useExportStore } from '@data/stores/export.store.ts';
import { exportSvg } from '@rendering/export/svg-export.ts';
import { exportPng } from '@rendering/export/png-export.ts';
import { exportFigmaSvg } from '@rendering/export/figma-svg-export.ts';
import { useKeyboardShortcuts } from '@ui/hooks/useKeyboardShortcuts.ts';
import { Toolbar } from './Toolbar.tsx';
import { Sidebar } from './Sidebar.tsx';
import { Canvas } from './Canvas.tsx';
import { Toast } from '@ui/components/Toast.tsx';
import type { ToastProps } from '@ui/components/Toast.tsx';
import styles from './AppLayout.module.css';

type ToastState = Pick<ToastProps, 'message' | 'type'> | null;

export const AppLayout: FC = () => {
  const exportStore = useExportStore();
  const [toast, setToast] = useState<ToastState>(null);

  const handleExport = useCallback(async () => {
    exportStore.setExporting(true);
    try {
      const { format, scale, backgroundColor, fileName, width, height } = exportStore.options;
      if (format === 'svg') {
        exportSvg(fileName);
      } else if (format === 'figma-svg') {
        exportFigmaSvg(fileName);
      } else if (format === 'glb' || format === 'obj') {
        const { export3D } = await import('@rendering/export/three-d-export.ts');
        await export3D(fileName || 'spreadsheet-graphic', format);
      } else {
        await exportPng(fileName, scale, backgroundColor, width, height);
      }
      exportStore.markExported();
      setToast({ message: `Exported ${format.toUpperCase()} successfully`, type: 'success' });
    } catch (err) {
      console.error('Export failed:', err);
      exportStore.setExporting(false);
      setToast({ message: 'Export failed. Please try again.', type: 'error' });
    }
  }, [exportStore]);

  useKeyboardShortcuts(handleExport);

  return (
    <div className={styles.app}>
      <Toolbar onExport={handleExport} />
      <div className={styles.body}>
        <Canvas />
        <Sidebar onExport={handleExport} />
      </div>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};
