import { useEffect } from 'react';
import { useSpreadsheetStore } from '@data/stores/spreadsheet.store.ts';

export function useKeyboardShortcuts(
  onExport?: () => void,
  onNavigate?: (dir: 'up' | 'down' | 'left' | 'right') => void,
) {
  const undo = useSpreadsheetStore((s) => s.undo);
  const redo = useSpreadsheetStore((s) => s.redo);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ctrl+Z = undo
      if (e.ctrlKey && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        undo();
      }
      // Ctrl+Shift+Z = redo
      if (e.ctrlKey && e.shiftKey && e.key === 'Z') {
        e.preventDefault();
        redo();
      }
      // Ctrl+E = export
      if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        onExport?.();
      }
      // Arrow keys for navigation
      if (!e.ctrlKey && !e.altKey) {
        if (e.key === 'ArrowUp') { onNavigate?.('up'); }
        if (e.key === 'ArrowDown') { onNavigate?.('down'); }
        if (e.key === 'ArrowLeft') { onNavigate?.('left'); }
        if (e.key === 'ArrowRight') { onNavigate?.('right'); }
        if (e.key === 'Tab') {
          e.preventDefault();
          onNavigate?.(e.shiftKey ? 'left' : 'right');
        }
        if (e.key === 'Enter') {
          onNavigate?.('down');
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, onExport, onNavigate]);
}
