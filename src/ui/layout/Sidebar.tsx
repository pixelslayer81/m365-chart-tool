import type { FC } from 'react';
import { useUiStore } from '@data/stores/ui.store.ts';
import { ExportPanel } from '@ui/panels/ExportPanel.tsx';
import { BuilderPanel } from '@ui/panels/BuilderPanel.tsx';
import styles from './Sidebar.module.css';

type TabId = 'builder' | 'export';

const TABS: { id: TabId; label: string }[] = [
  { id: 'builder', label: 'Builder' },
  { id: 'export', label: 'Export' },
];

interface SidebarProps {
  onExport: () => void;
}

export const Sidebar: FC<SidebarProps> = ({ onExport }) => {
  const { activePanel, setActivePanel, sidebarOpen } = useUiStore();

  if (!sidebarOpen) return null;

  return (
    <div className={styles.sidebar}>
      {/* Tab bar */}
      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activePanel === tab.id ? styles.activeTab : ''}`}
            onClick={() => setActivePanel(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel content — key forces remount for fadeIn animation */}
      <div className={styles.content} key={activePanel}>
        {activePanel === 'builder' && <BuilderPanel />}
        {activePanel === 'export' && <ExportPanel onExport={onExport} />}
      </div>
    </div>
  );
};
