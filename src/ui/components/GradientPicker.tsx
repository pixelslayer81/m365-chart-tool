import { type FC, useRef, useCallback } from 'react';
import styles from './GradientPicker.module.css';

type GradientVariant = 'green' | 'red';

interface GradientPickerProps {
  onColorSelect: (color: string) => void;
  variant?: GradientVariant;
}

type Stop = { pos: number; color: [number, number, number] };

const GREEN_STOPS: Stop[] = [
  { pos: 0, color: [255, 255, 255] },
  { pos: 0.25, color: [244, 246, 245] },
  { pos: 0.45, color: [205, 234, 152] },
  { pos: 0.7, color: [28, 120, 68] },
  { pos: 1, color: [10, 58, 32] },
];

const RED_STOPS: Stop[] = [
  { pos: 0, color: [236, 111, 163] },    // Hot pink
  { pos: 0.18, color: [241, 138, 158] }, // Light pink
  { pos: 0.35, color: [243, 142, 121] }, // Salmon
  { pos: 0.5, color: [245, 153, 89] },   // Peach / orange peak
  { pos: 0.68, color: [219, 90, 80] },   // Red-orange
  { pos: 0.85, color: [195, 55, 55] },   // Brick
  { pos: 1, color: [168, 47, 53] },      // Deep red
];

function interpolateColor(stops: Stop[], pct: number): string {
  let i = 0;
  for (; i < stops.length - 1; i++) {
    if (pct <= stops[i + 1].pos) break;
  }
  const a = stops[i];
  const b = stops[i + 1];
  const t = (pct - a.pos) / (b.pos - a.pos);
  const r = Math.round(a.color[0] + (b.color[0] - a.color[0]) * t);
  const g = Math.round(a.color[1] + (b.color[1] - a.color[1]) * t);
  const bl = Math.round(a.color[2] + (b.color[2] - a.color[2]) * t);
  return '#' + [r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function stopsToCssGradient(stops: Stop[]): string {
  const parts = stops.map((s) => {
    const [r, g, b] = s.color;
    return `rgb(${r}, ${g}, ${b}) ${Math.round(s.pos * 100)}%`;
  });
  return `linear-gradient(to right, ${parts.join(', ')})`;
}

export const GradientPicker: FC<GradientPickerProps> = ({ onColorSelect, variant = 'green' }) => {
  const barRef = useRef<HTMLDivElement>(null);
  const stops = variant === 'red' ? RED_STOPS : GREEN_STOPS;

  const pickColor = useCallback((clientX: number) => {
    const el = barRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onColorSelect(interpolateColor(stops, pct));
  }, [onColorSelect, stops]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    pickColor(e.clientX);
    const move = (me: MouseEvent) => pickColor(me.clientX);
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }, [pickColor]);

  return (
    <div
      ref={barRef}
      className={styles.gradientBar}
      style={{ background: stopsToCssGradient(stops) }}
      onMouseDown={handleMouseDown}
      title={variant === 'red' ? 'Drag to pick a red shade' : 'Drag to pick a green shade'}
    />
  );
};
