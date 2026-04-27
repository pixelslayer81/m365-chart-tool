import { downloadBlob } from './export-utils.ts';

export async function exportObj(fileName = 'spreadsheet-graphic'): Promise<void> {
  const { buildSceneFromSvg } = await import('./svg-to-three.ts');
  const { OBJExporter } = await import('three/addons/exporters/OBJExporter.js');

  const scene = await buildSceneFromSvg();
  const exporter = new OBJExporter();
  const objString = exporter.parse(scene);
  const blob = new Blob([objString], { type: 'text/plain' });
  downloadBlob(blob, `${fileName}.obj`);
}
