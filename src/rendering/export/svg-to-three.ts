import type { Group } from 'three';
import { getCanvasSvg } from './export-utils.ts';
import { useBuilderStore } from '@data/stores/builder.store.ts';

/**
 * Build a Three.js scene from the current canvas SVG.
 *
 * Reuses the same cleaning steps as figma-svg-export (strip interactive
 * elements, foreignObjects, cursors, flatten canvas transform, crop viewBox)
 * then converts the SVG paths into extruded 3D geometry via SVGLoader.
 */
export async function buildSceneFromSvg() {
  const THREE = await import('three');
  const { SVGLoader } = await import('three/addons/loaders/SVGLoader.js');

  const svg = getCanvasSvg();
  if (!svg) throw new Error('No SVG element found for export');

  // --- Clone + clean (same as figma-svg-export steps 1-7) ---
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const { x, y, width, height } = useBuilderStore.getState().config;

  // 1. Remove interactive elements
  clone.querySelectorAll('[data-interactive="true"]').forEach((el) => el.remove());

  // 2. Remove <foreignObject>
  clone.querySelectorAll('foreignObject').forEach((el) => el.remove());

  // 3. Strip cursor styles
  clone.querySelectorAll('*').forEach((el) => {
    const htmlEl = el as HTMLElement;
    if (htmlEl.style?.cursor) htmlEl.style.removeProperty('cursor');
  });

  // 4. Flatten canvas transform
  const canvasContent = clone.querySelector('[data-canvas-content]');
  if (canvasContent) {
    canvasContent.removeAttribute('transform');
    canvasContent.removeAttribute('class');
    canvasContent.removeAttribute('data-canvas-content');
  }

  // 5-6. Crop viewBox to builder box
  const pad = 10;
  const vbX = x - pad;
  const vbY = y - pad;
  const vbW = width + pad * 2;
  const vbH = height + pad * 2;
  clone.setAttribute('viewBox', `${vbX} ${vbY} ${vbW} ${vbH}`);
  clone.setAttribute('width', String(vbW));
  clone.setAttribute('height', String(vbH));

  // 7. Clean background
  clone.style.removeProperty('background');
  clone.removeAttribute('style');

  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

  // --- Parse SVG via SVGLoader ---
  const svgString = new XMLSerializer().serializeToString(clone);
  const loader = new SVGLoader();
  const svgData = loader.parse(svgString);

  // --- Build Three.js scene ---
  const scene = new THREE.Scene();
  scene.name = 'SVGExport';

  // Build a lookup from SVG ids → THREE.Group for hierarchy preservation
  const idGroupMap = new Map<string, Group>();

  // Walk the cleaned SVG DOM to build the group hierarchy
  function walkGroups(svgEl: Element, parentGroup: Group) {
    for (const child of Array.from(svgEl.children)) {
      if (child.tagName.toLowerCase() === 'g') {
        const group = new THREE.Group();
        const id = child.getAttribute('id');
        if (id) {
          group.name = id;
          idGroupMap.set(id, group);
        }
        parentGroup.add(group);
        walkGroups(child, group);
      }
    }
  }

  const rootGroup = new THREE.Group();
  rootGroup.name = 'Root';
  scene.add(rootGroup);
  walkGroups(clone, rootGroup);

  // Extrusion settings
  const extrudeDepth = 2;
  const extrudeSettings = {
    depth: extrudeDepth,
    bevelEnabled: false,
  };

  // Process SVGLoader paths → extruded meshes
  for (const path of svgData.paths) {
    const fillColor = path.color;
    const fillOpacity = path.userData?.style?.fillOpacity ?? 1;

    // Determine parent group from the path's userData (SVGLoader stores the node)
    let parentGroup = rootGroup;
    const node = path.userData?.node as Element | undefined;
    if (node) {
      // Walk up the DOM to find the nearest ancestor <g> with an id
      let ancestor = node.parentElement;
      while (ancestor) {
        const id = ancestor.getAttribute('id');
        if (id && idGroupMap.has(id)) {
          parentGroup = idGroupMap.get(id)!;
          break;
        }
        ancestor = ancestor.parentElement;
      }
    }

    const shapes = SVGLoader.createShapes(path);
    for (const shape of shapes) {
      const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);

      const material = new THREE.MeshStandardMaterial({
        color: fillColor,
        opacity: fillOpacity,
        transparent: fillOpacity < 1,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geometry, material);

      // SVG y-axis points down; Three.js y-axis points up. Flip y.
      mesh.scale.set(1, -1, 1);

      // Give mesh a name from the SVG element id if available
      if (node) {
        const id = node.getAttribute('id');
        if (id) mesh.name = id;
      }

      parentGroup.add(mesh);
    }
  }

  // Add a default light so GLB viewers show colors
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(0, 0, 100);
  scene.add(dirLight);

  return scene;
}
