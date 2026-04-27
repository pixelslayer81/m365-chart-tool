import { downloadBlob } from './export-utils.ts';

export async function exportGlb(fileName = 'spreadsheet-graphic'): Promise<void> {
  const { buildSceneFromSvg } = await import('./svg-to-three.ts');
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');

  const scene = await buildSceneFromSvg();
  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(scene, { binary: true });
  const blob = new Blob([glb as ArrayBuffer], { type: 'model/gltf-binary' });
  downloadBlob(blob, `${fileName}.glb`);
}
