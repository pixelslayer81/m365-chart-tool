import type { FC } from 'react';
import type { ExportFormat, ResolutionPreset } from '@data/models/export.types.ts';
import { useExportStore } from '@data/stores/export.store.ts';
import { Dropdown } from '@ui/components/Dropdown.tsx';
import { NumberInput } from '@ui/components/NumberInput.tsx';
import { ToggleSwitch } from '@ui/components/ToggleSwitch.tsx';
import styles from './ExportPanel.module.css';

interface ExportPanelProps {
  onExport: () => void;
}

export const ExportPanel: FC<ExportPanelProps> = ({ onExport }) => {
  const store = useExportStore();

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Export</h3>

      <div className={styles.fields}>
        <Dropdown
          label="Format"
          value={store.options.format}
          variant="dark"
          options={[
            { value: 'svg', label: 'SVG' },
            { value: 'png', label: 'PNG' },
            { value: 'figma-svg', label: 'Figma SVG' },
            { value: 'glb', label: 'GLB (3D)' },
            { value: 'obj', label: 'OBJ (3D)' },
          ]}
          onChange={(v) => store.setFormat(v as ExportFormat)}
        />

        {store.options.format === 'png' && (
          <>
            <Dropdown
              label="Resolution"
              value={store.options.resolutionPreset}
              variant="dark"
              options={[
                { value: 'auto', label: 'Auto (Scale based)' },
                { value: '1k', label: '1K (1024px)' },
                { value: '2k', label: '2K (2048px)' },
                { value: '4k', label: '4K (3840px)' },
                { value: '6k', label: '6K (6144px)' },
                { value: '8k', label: '8K (7680px)' },
              ]}
              onChange={(v) => store.setResolutionPreset(v as ResolutionPreset)}
            />

            {store.options.resolutionPreset === 'auto' && (
              <NumberInput
                label="Scale (DPI multiplier)"
                value={store.options.scale}
                onChange={store.setScale}
                min={1}
                max={4}
                step={1}
              />
            )}
          </>
        )}

        <div className={styles.field}>
          <label className={styles.fieldLabel}>File Name</label>
          <input
            className={styles.input}
            value={store.options.fileName || ''}
            onChange={(e) => store.setFileName(e.target.value)}
          />
        </div>

        <ToggleSwitch
          checked={store.options.includeTitle}
          onChange={store.setIncludeTitle}
          label="Include title"
        />
      </div>

      <button
        className={styles.exportBtn}
        onClick={onExport}
        disabled={store.isExporting}
      >
        {store.isExporting && <span className={styles.spinner} />}
        {store.isExporting ? 'Exporting...' : `Export ${
          store.options.format === 'figma-svg' ? 'Figma SVG'
          : store.options.format === 'glb' ? 'GLB'
          : store.options.format === 'obj' ? 'OBJ'
          : store.options.format.toUpperCase()
        }`}
      </button>

      {store.lastExportTime && (
        <p className={styles.lastExport}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Exported at {new Date(store.lastExportTime).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
};
