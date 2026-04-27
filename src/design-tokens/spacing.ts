export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const CELL_DEFAULTS = {
  width: 100,
  height: 28,
  headerHeight: 32,
  rowNumberWidth: 40,
  padding: 6,
  borderWidth: 1,
} as const;

export const CHART_DEFAULTS = {
  width: 500,
  height: 340,
  margin: { top: 40, right: 30, bottom: 50, left: 60 },
  barGap: 0.2,
  dotRadius: 4,
  lineWidth: 2,
  gridLineOpacity: 0.15,
} as const;

export const BORDER = {
  radius: 4,
  dashedStroke: '6 4',
  dashedWidth: 2,
  solidWidth: 1,
} as const;

export const SHADOW = {
  xs: '0 1px 2px rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)',
  md: '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.04)',
  lg: '0 10px 15px rgba(0, 0, 0, 0.08), 0 4px 6px rgba(0, 0, 0, 0.04)',
  focus: '0 0 0 3px rgba(67, 160, 71, 0.25)',
} as const;

export const TRANSITION = {
  fast: '100ms ease',
  normal: '150ms ease',
  slow: '250ms ease',
  spring: '250ms cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

export const RADIUS = {
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 9999,
} as const;
