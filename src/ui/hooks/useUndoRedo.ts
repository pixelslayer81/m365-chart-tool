import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';

export function useUndoRedo() {
  const undo = useSpreadsheetStore((s) => s.undo);
  const redo = useSpreadsheetStore((s) => s.redo);
  const canUndo = useSpreadsheetStore((s) => s.canUndo);
  const canRedo = useSpreadsheetStore((s) => s.canRedo);
  return { undo, redo, canUndo: canUndo(), canRedo: canRedo() };
}
