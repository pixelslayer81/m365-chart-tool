/** Trigger a browser download for a Blob */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Get the root SVG element from the canvas */
export function getCanvasSvg(): SVGSVGElement | null {
  return document.querySelector('#export-canvas svg') as SVGSVGElement | null;
}

/** Remove all elements marked with data-export-ignore from a cloned SVG */
export function stripExportIgnored(root: Element): void {
  root.querySelectorAll('[data-export-ignore]').forEach((el) => el.remove());
}
