import type { FC } from 'react';
import { useExportStore } from '@data/stores/export.store.ts';
import styles from './Toolbar.module.css';

interface ToolbarProps {
  onExport: () => void;
}

export const Toolbar: FC<ToolbarProps> = ({ onExport }) => {
  const { isExporting } = useExportStore();

  return (
    <div className={styles.toolbar}>
      <div className={styles.left}>
        <span className={styles.logo}>M365</span>
        <span className={styles.appName}>Spreadsheet &amp; Charts</span>
      </div>

      <div className={styles.center} />

      <div className={styles.right} />
    </div>
  );
};
