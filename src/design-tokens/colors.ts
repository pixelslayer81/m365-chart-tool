export const GREEN = {
  50: '#E8F5E9',
  100: '#C8E6C9',
  200: '#A5D6A7',
  300: '#81C784',
  400: '#66BB6A',
  500: '#4CAF50',
  600: '#43A047',
  700: '#388E3C',
  800: '#2E7D32',
  900: '#1B5E20',
} as const;

export const GRAY = {
  50: '#FAFAFA',
  100: '#F5F5F5',
  200: '#EEEEEE',
  300: '#E0E0E0',
  400: '#BDBDBD',
  500: '#9E9E9E',
  600: '#757575',
  700: '#616161',
  800: '#424242',
  900: '#212121',
} as const;

export const STATUS = {
  error: '#EF4444',
  errorLight: '#FEF2F2',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  info: '#3B82F6',
  infoLight: '#EFF6FF',
  success: GREEN[600],
  successLight: GREEN[50],
} as const;

export const SEMANTIC = {
  headerBg: GREEN[700],
  headerText: '#FFFFFF',
  cellBg: '#FFFFFF',
  cellText: GRAY[900],
  cellBorder: GRAY[300],
  dashedBorder: GREEN[600],
  selectionIndicator: GREEN[900],
  filterIcon: '#FFFFFF',
  formulaBarBg: GRAY[50],
  formulaBarText: GRAY[800],
  summaryCardBg: '#FFFFFF',
  summaryCardAccent: GREEN[600],
  canvasBg: GRAY[100],
  toolbarBg: '#FFFFFF',
  sidebarBg: GRAY[50],
  hoverBg: GREEN[50],
  selectedRow: GREEN[50],
  alternateRow: GRAY[50],
  textPrimary: GRAY[900],
  textSecondary: GRAY[700],
  textTertiary: GRAY[500],
  borderDefault: GRAY[300],
  borderSubtle: GRAY[200],
} as const;

export const CHART_FILLS = [
  GREEN[700],
  GREEN[500],
  GREEN[300],
  GREEN[200],
  GREEN[100],
  GREEN[800],
  GREEN[400],
  GREEN[600],
] as const;

export type GreenShade = keyof typeof GREEN;
export type GrayShade = keyof typeof GRAY;
