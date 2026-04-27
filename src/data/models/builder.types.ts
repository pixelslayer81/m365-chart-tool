export type BuilderMode = 'none' | 'spreadsheet' | 'graph';
export type BorderStyle = 'none' | 'solid' | 'dashed' | 'dashed-fill';
export type BuilderChartType = 'none' | 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'freedraw';

export type FreeDrawToolType = 'select' | 'pencil' | 'line' | 'rect' | 'circle' | 'triangle';

export interface FreeDrawPathElement {
  type: 'path';
  id: string;
  d: string;
  color: string;
  strokeWidth: number;
}

export interface FreeDrawLineElement {
  type: 'line';
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  strokeWidth: number;
}

export interface FreeDrawRectElement {
  type: 'rect';
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
  filled: boolean;
  fillColor?: string;
}

export interface FreeDrawCircleElement {
  type: 'circle';
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  strokeWidth: number;
  filled: boolean;
  fillColor?: string;
}

export interface FreeDrawTriangleElement {
  type: 'triangle';
  id: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  strokeWidth: number;
  filled: boolean;
  fillColor?: string;
}

export type FreeDrawElement =
  | FreeDrawPathElement
  | FreeDrawLineElement
  | FreeDrawRectElement
  | FreeDrawCircleElement
  | FreeDrawTriangleElement;
export type BuilderFontFamily = 'segoe' | 'arial' | 'georgia' | 'cascadia' | 'times';
export type BuilderTextAlign = 'left' | 'center' | 'right';

export interface BuilderTypography {
  fontSize: number;
  fontColor: string;
  bold: boolean;
  italic: boolean;
  fontFamily: BuilderFontFamily;
  textAlign: BuilderTextAlign;
}

export interface BuilderTextBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
}

export interface BuilderDecoBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fillColor: string;
  borderStyle: BorderStyle;
  borderColor: string;
  borderStroke: number;
}

export type MarkerShape = 'circle' | 'square' | 'triangle';

export type CircleAnchor =
  | 'topLeft'
  | 'topRight'
  | 'bottomLeft'
  | 'bottomRight'
  | 'topMid'
  | 'rightMid'
  | 'bottomMid'
  | 'leftMid';

export interface GraphSeries {
  label: string;
  data: number[];
  color: string;
  marker: MarkerShape;
  filled: boolean;
  visible: boolean;
}

export interface BuilderBoxConfig {
  // Dimensions & position
  width: number;
  height: number;
  x: number;
  y: number;

  // Border
  borderStyle: BorderStyle;
  borderColor: string;
  borderStroke: number;

  // Fill
  fillColor: string;

  // Resize grip
  showResizeGrip: boolean;
  resizeGripColor: string;
  resizeGripSize: number;
  resizeGripOffsetX: number;
  resizeGripOffsetY: number;

  // Corner circles
  showCornerCircles: boolean;
  cornerCircleTopLeft: boolean;
  cornerCircleTopRight: boolean;
  cornerCircleBottomLeft: boolean;
  cornerCircleBottomRight: boolean;
  cornerCircleTopMid: boolean;
  cornerCircleRightMid: boolean;
  cornerCircleBottomMid: boolean;
  cornerCircleLeftMid: boolean;
  cornerCircleSize: number;
  cornerCircleColor: string;
  cornerCircleOutline: boolean;
  cornerCircleStrokeWidth: number;

  // Handle arrow — anchored to one of the corner/midpoint circles
  showHandleArrow: boolean;
  handleArrowAnchor: CircleAnchor;
  handleArrowColor: string;
  handleArrowSize: number;
  handleArrowStrokeWidth: number;

  // Mode
  mode: BuilderMode;

  // Typography
  typography: BuilderTypography;

  // Spreadsheet mode
  spreadsheetRows: number;
  spreadsheetCols: number;
  spreadsheetData: Record<string, string>;
  spreadsheetCellColors: Record<string, string>;
  spreadsheetCellOpacity: number;
  spreadsheetShowCellLines: boolean;
  spreadsheetCellLineColor: string;
  spreadsheetCellLineWidth: number;
  spreadsheetShowLetters: boolean;
  spreadsheetLetterColor: string;
  spreadsheetLetterSize: number;
  spreadsheetShowNumbers: boolean;
  spreadsheetNumberColor: string;
  spreadsheetNumberSize: number;
  spreadsheetShowCornerTriangle: boolean;
  spreadsheetShowTopLeftIcon: boolean;
  spreadsheetIconDetached: boolean;
  spreadsheetIconDetachedX: number;
  spreadsheetIconDetachedY: number;
  spreadsheetIconFill: string;
  spreadsheetIconStroke: string;
  spreadsheetIconStrokeWidth: number;
  spreadsheetIconScale: number;
  spreadsheetIconTriangleSize: number;
  spreadsheetIconOffsetX: number;
  spreadsheetIconOffsetY: number;

  // Text boxes
  textBoxes: BuilderTextBox[];

  // Decorative boxes
  decoBoxes: BuilderDecoBox[];

  // Graph mode
  graphType: BuilderChartType;
  graphTitle: string;
  graphCategories: string[];
  graphValues: number[];
  graphSeries: GraphSeries[];
  graphMarkerSize: number;
  graphLineStroke: number;
  graphBgColor: string;
  graphGridLineColor: string;
  graphGridLineStroke: number;
  graphGridLineCount: number;
  graphSecondaryGridLineCount: number;
  graphBaseLineColor: string;
  graphBaseLineStroke: number;
  graphBottomLineColor: string;
  graphBottomLineStroke: number;
  graphCategorySize: number;
  graphValueSize: number;
  graphValueColor: string;
  graphValueBold: boolean;
  graphValueItalic: boolean;
  graphShowTitle: boolean;
  graphShowLegend: boolean;
  graphShowGridLines: boolean;
  graphShowSecondaryGridLines: boolean;
  graphShowCategories: boolean;
  graphShowYLabels: boolean;
  graphBarStrokeColor: string;
  graphBarStrokeWidth: number;
  graphBarFillColor: string;

  // Free draw
  freeDrawElements: FreeDrawElement[];
}
