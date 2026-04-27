import { downloadBlob, getCanvasSvg, stripExportIgnored } from './export-utils.ts';
import { useUiStore } from '@data/stores/ui.store.ts';

export function exportFigmaSvg(fileName = 'spreadsheet-graphic'): void {
  const svg = getCanvasSvg();
  if (!svg) {
    console.error('No SVG element found for export');
    return;
  }

  const { canvasWidth, canvasHeight } = useUiStore.getState();

  // Clone to avoid mutating the live DOM
  const clone = svg.cloneNode(true) as SVGSVGElement;

  // 1. Remove all elements with data-interactive="true" or data-export-ignore
  const interactiveEls = clone.querySelectorAll('[data-interactive="true"]');
  interactiveEls.forEach((el) => el.remove());
  stripExportIgnored(clone);

  // 2. Remove all <foreignObject> elements
  const foreignObjects = clone.querySelectorAll('foreignObject');
  foreignObjects.forEach((el) => el.remove());

  // 3. Strip cursor-related inline styles
  const allElements = clone.querySelectorAll('*');
  allElements.forEach((el) => {
    const htmlEl = el as HTMLElement;
    if (htmlEl.style?.cursor) {
      htmlEl.style.removeProperty('cursor');
    }
  });

  // 4. Find [data-canvas-content] group — remove transform, class, and data attr
  const canvasContent = clone.querySelector('[data-canvas-content]');
  if (canvasContent) {
    canvasContent.removeAttribute('transform');
    canvasContent.removeAttribute('class');
    canvasContent.removeAttribute('data-canvas-content');
  }

  // 5. Set viewBox to full canvas
  clone.setAttribute('viewBox', `0 0 ${canvasWidth} ${canvasHeight}`);

  // 6. Set width/height to canvas dimensions
  clone.setAttribute('width', String(canvasWidth));
  clone.setAttribute('height', String(canvasHeight));

  // 7. Remove canvas background style
  clone.style.removeProperty('background');
  clone.removeAttribute('style');

  // 8. Set xmlns attributes
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  // 9. Serialize and download
  const svgString = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, `${fileName}.svg`);
}
