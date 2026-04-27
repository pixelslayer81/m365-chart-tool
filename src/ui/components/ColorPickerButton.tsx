import { type FC, useState, useRef, useEffect } from 'react';
import styles from './ColorPickerButton.module.css';

interface ColorPickerButtonProps {
  currentColor: string;
  onColorSelect: (color: string) => void;
  size?: number;
}

/* ── Color conversion helpers ─────────────────────── */

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return '#' + [r, g, b]
    .map((n) => Math.round((n + m) * 255).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

function hexToHsv(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (!/^[0-9A-Fa-f]{6}$/.test(h)) return [0, 0, 0];
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let hue = 0;
  if (d !== 0) {
    if (max === r) hue = 60 * (((g - b) / d + 6) % 6);
    else if (max === g) hue = 60 * ((b - r) / d + 2);
    else hue = 60 * ((r - g) / d + 4);
  }
  return [hue, max === 0 ? 0 : d / max, max];
}

/* ── Constants ────────────────────────────────────── */

const WHEEL_SIZE = 160;
const RING_WIDTH = 20;
const RING_MID = WHEEL_SIZE / 2 - RING_WIDTH / 2;
const INNER_RADIUS = WHEEL_SIZE / 2 - RING_WIDTH;
const SV_W = 160;
const SV_H = 100;

/* ── Component ────────────────────────────────────── */

export const ColorPickerButton: FC<ColorPickerButtonProps> = ({
  currentColor,
  onColorSelect,
  size = 20,
}) => {
  const [open, setOpen] = useState(false);
  const [hue, setHue] = useState(0);
  const [sat, setSat] = useState(1);
  const [val, setVal] = useState(1);
  const [hexInput, setHexInput] = useState(currentColor);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const svRef = useRef<HTMLDivElement>(null);

  const color = hsvToHex(hue, sat, val);
  const pureHue = `hsl(${hue}, 100%, 50%)`;

  // Open / close toggle
  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const [h, s, v] = hexToHsv(currentColor);
    setHue(h);
    setSat(s);
    setVal(v);
    setHexInput(currentColor.toUpperCase());

    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPopoverPos({
        top: Math.min(rect.bottom + 6, window.innerHeight - 320),
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 220)),
      });
    }
    setOpen(true);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (
        popoverRef.current && !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [open]);

  /* ── Hue wheel interaction ── */

  const handleWheelDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const updateWheel = (clientX: number, clientY: number, checkDist: boolean) => {
      const el = wheelRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = (clientX - rect.left) - cx;
      const dy = (clientY - rect.top) - cy;
      if (checkDist) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < INNER_RADIUS - 2) return;
      }
      let angle = Math.atan2(dx, -dy) * 180 / Math.PI;
      if (angle < 0) angle += 360;
      setHue(angle);
      const hex = hsvToHex(angle, sat, val);
      setHexInput(hex);
      onColorSelect(hex);
    };

    updateWheel(e.clientX, e.clientY, true);

    const move = (me: MouseEvent) => updateWheel(me.clientX, me.clientY, false);
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  /* ── Saturation-Value interaction ── */

  const handleSvDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const updateSv = (clientX: number, clientY: number) => {
      const el = svRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const y = Math.max(0, Math.min(clientY - rect.top, rect.height));
      const newS = x / rect.width;
      const newV = 1 - y / rect.height;
      setSat(newS);
      setVal(newV);
      const hex = hsvToHex(hue, newS, newV);
      setHexInput(hex);
      onColorSelect(hex);
    };

    updateSv(e.clientX, e.clientY);

    const move = (me: MouseEvent) => updateSv(me.clientX, me.clientY);
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  /* ── Hex input ── */

  const handleHexChange = (raw: string) => {
    setHexInput(raw);
    const cleaned = raw.startsWith('#') ? raw : '#' + raw;
    if (/^#[0-9A-Fa-f]{6}$/.test(cleaned)) {
      const [h, s, v] = hexToHsv(cleaned);
      setHue(h);
      setSat(s);
      setVal(v);
      onColorSelect(cleaned.toUpperCase());
    }
  };

  /* ── Indicator positions ── */

  const hueRad = hue * Math.PI / 180;
  const wheelIx = WHEEL_SIZE / 2 + RING_MID * Math.sin(hueRad);
  const wheelIy = WHEEL_SIZE / 2 - RING_MID * Math.cos(hueRad);

  const svIx = sat * SV_W;
  const svIy = (1 - val) * SV_H;

  return (
    <div style={{ display: 'inline-block' }}>
      <button
        ref={triggerRef}
        className={styles.trigger}
        style={{ width: size, height: size }}
        onClick={handleToggle}
        title="Custom color picker"
      />
      {open && (
        <div
          ref={popoverRef}
          className={styles.popover}
          style={{ top: popoverPos.top, left: popoverPos.left }}
        >
          {/* Hue wheel */}
          <div
            ref={wheelRef}
            className={styles.wheel}
            onMouseDown={handleWheelDown}
          >
            <div className={styles.wheelInner} />
            <div
              className={styles.indicator}
              style={{ left: wheelIx, top: wheelIy, background: pureHue }}
            />
          </div>

          {/* Saturation-Value area */}
          <div
            ref={svRef}
            className={styles.svArea}
            style={{
              background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pureHue})`,
            }}
            onMouseDown={handleSvDown}
          >
            <div
              className={styles.indicator}
              style={{ left: svIx, top: svIy, background: color }}
            />
          </div>

          {/* Hex input + preview */}
          <div className={styles.hexRow}>
            <div className={styles.preview} style={{ background: color }} />
            <input
              className={styles.hexInput}
              value={hexInput}
              onChange={(e) => handleHexChange(e.target.value)}
              placeholder="#000000"
              maxLength={7}
            />
          </div>
        </div>
      )}
    </div>
  );
};
