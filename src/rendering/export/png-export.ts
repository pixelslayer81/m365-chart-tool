import { downloadBlob, getCanvasSvg, stripExportIgnored } from './export-utils.ts';
import { useUiStore } from '@data/stores/ui.store.ts';

export async function exportPng(
  fileName = 'spreadsheet-graphic',
  scale = 2,
  backgroundColor = '#FFFFFF',
  width?: number,
  height?: number,
): Promise<void> {
  const svg = getCanvasSvg();
  if (!svg) {
    console.error('No SVG element found for export');
    return;
  }

  const { canvasWidth, canvasHeight } = useUiStore.getState();

  // Clone SVG and clean it
  const clone = svg.cloneNode(true) as SVGSVGElement;
  stripExportIgnored(clone);

  // Remove the canvasContent transform (pan offset)
  const canvasContent = clone.querySelector('[data-canvas-content]');
  if (canvasContent) {
    canvasContent.removeAttribute('transform');
  }

  // Set explicit dimensions on the clone
  clone.setAttribute('viewBox', `0 0 ${canvasWidth} ${canvasHeight}`);
  clone.setAttribute('width', String(canvasWidth));
  clone.setAttribute('height', String(canvasHeight));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  // Remove inline cursor/aspect-ratio styles, set white background
  clone.removeAttribute('style');
  clone.style.background = backgroundColor;

  // Determine output dimensions
  const outW = width || canvasWidth;
  const outH = height || canvasHeight;
  const pixelRatio = width && height
    ? Math.max(width / canvasWidth, height / canvasHeight)
    : scale;

  // Serialize SVG to a data URL
  const svgString = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.width = canvasWidth;
    img.height = canvasHeight;

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load SVG as image'));
      img.src = svgUrl;
    });

    // Draw to canvas at target resolution
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(canvasWidth * pixelRatio);
    canvas.height = Math.round(canvasHeight * pixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get canvas 2d context');

    // Fill background
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw SVG image scaled to fill canvas
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Export as PNG blob
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Canvas toBlob failed'));
      }, 'image/png');
    });

    downloadBlob(blob, `${fileName}.png`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
