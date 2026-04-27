import { downloadBlob, getCanvasSvg, stripExportIgnored } from './export-utils.ts';
import { useUiStore } from '@data/stores/ui.store.ts';

export function exportSvg(fileName = 'spreadsheet-graphic'): void {
  const svg = getCanvasSvg();
  if (!svg) {
    console.error('No SVG element found for export');
    return;
  }

  const { canvasWidth, canvasHeight } = useUiStore.getState();

  // Clone to avoid mutating the live DOM
  const clone = svg.cloneNode(true) as SVGSVGElement;

  // Remove UI-only elements (grid, rulers, guides, selection outlines)
  stripExportIgnored(clone);

  // Set viewBox and explicit dimensions for the full canvas
  clone.setAttribute('viewBox', `0 0 ${canvasWidth} ${canvasHeight}`);
  clone.setAttribute('width', String(canvasWidth));
  clone.setAttribute('height', String(canvasHeight));

  // Ensure xmlns is set
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  const svgString = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, `${fileName}.svg`);
}
