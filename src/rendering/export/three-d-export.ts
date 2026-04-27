export async function export3D(fileName: string, format: 'glb' | 'obj'): Promise<void> {
  if (format === 'glb') {
    const { exportGlb } = await import('./three-export-glb.ts');
    await exportGlb(fileName);
  } else {
    const { exportObj } = await import('./three-export-obj.ts');
    await exportObj(fileName);
  }
}
