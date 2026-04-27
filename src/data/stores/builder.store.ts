import { create } from 'zustand';
import type {
  BuilderBoxConfig,
  BuilderMode,
  BorderStyle,
  BuilderChartType,
  BuilderTypography,
  BuilderFontFamily,
  BuilderTextAlign,
  BuilderTextBox,
  BuilderDecoBox,
  GraphSeries,
  MarkerShape,
  FreeDrawToolType,
  FreeDrawElement,
  CircleAnchor,
} from '@data/models/builder.types.ts';

const DECO_BOX_DEFAULTS = {
  fillColor: '#FFFFFF',
  borderStyle: 'solid' as BorderStyle,
  borderColor: '#1C7844',
  borderStroke: 3,
};

interface BuilderPreset {
  name: string;
  config: BuilderBoxConfig;
}

interface DrawingRect {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

type ClipboardEntry =
  | { type: 'textBox'; data: BuilderTextBox }
  | { type: 'decoBox'; data: BuilderDecoBox }
  | { type: 'freeDraw'; data: FreeDrawElement }
  | null;

interface UndoSnapshot {
  config: BuilderBoxConfig;
  boxDrawn: boolean;
}

interface BuilderState {
  config: BuilderBoxConfig;
  selected: boolean;
  presets: BuilderPreset[];
  paintColor: string | null;
  typingMode: boolean;
  editingCell: string | null;
  textBoxMode: boolean;
  editingTextBox: string | null;
  selectedTextBox: string | null;
  drawingTextBox: DrawingRect | null;
  interactiveChartMode: boolean;
  decoBoxMode: boolean;
  drawingDecoBox: DrawingRect | null;
  selectedDecoBox: string | null;
  decoBoxDefaults: typeof DECO_BOX_DEFAULTS;
  boxDrawn: boolean;
  drawingBox: DrawingRect | null;
  freeDrawTool: FreeDrawToolType;
  freeDrawColor: string;
  freeDrawFillColor: string;
  freeDrawStrokeWidth: number;
  freeDrawFilled: boolean;
  freeDrawing: boolean;
  selectedFreeDrawElement: string | null;
  clipboard: ClipboardEntry;
  _undoStack: UndoSnapshot[];
  _redoStack: UndoSnapshot[];
}

interface BuilderActions {
  setDimensions: (width: number, height: number) => void;
  setPosition: (x: number, y: number) => void;
  setBorderStyle: (style: BorderStyle) => void;
  setBorderColor: (color: string) => void;
  setBorderStroke: (stroke: number) => void;
  setFillColor: (color: string) => void;
  toggleResizeGrip: () => void;
  setResizeGripColor: (color: string) => void;
  setResizeGripSize: (size: number) => void;
  setResizeGripOffsetX: (offset: number) => void;
  setResizeGripOffsetY: (offset: number) => void;
  toggleCornerCircles: () => void;
  toggleCornerCircle: (corner: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'topMid' | 'rightMid' | 'bottomMid' | 'leftMid') => void;
  setAllCornerCircles: (on: boolean) => void;
  setCornerCircleSize: (size: number) => void;
  setCornerCircleColor: (color: string) => void;
  toggleCornerCircleOutline: () => void;
  setCornerCircleStrokeWidth: (width: number) => void;
  toggleHandleArrow: () => void;
  setHandleArrowAnchor: (anchor: CircleAnchor) => void;
  setHandleArrowColor: (color: string) => void;
  setHandleArrowSize: (size: number) => void;
  setHandleArrowStrokeWidth: (width: number) => void;
  setMode: (mode: BuilderMode) => void;
  setTypography: (updates: Partial<BuilderTypography>) => void;
  setSpreadsheetSize: (rows: number, cols: number) => void;
  setSpreadsheetCell: (key: string, value: string) => void;
  setSpreadsheetCellColor: (key: string, color: string) => void;
  clearSpreadsheetCellColor: (key: string) => void;
  clearAllSpreadsheetCellColors: () => void;
  setSpreadsheetCellOpacity: (opacity: number) => void;
  toggleSpreadsheetCellLines: () => void;
  setSpreadsheetCellLineColor: (color: string) => void;
  setSpreadsheetCellLineWidth: (width: number) => void;
  toggleSpreadsheetLetters: () => void;
  setSpreadsheetLetterColor: (color: string) => void;
  setSpreadsheetLetterSize: (size: number) => void;
  toggleSpreadsheetNumbers: () => void;
  setSpreadsheetNumberColor: (color: string) => void;
  setSpreadsheetNumberSize: (size: number) => void;
  toggleSpreadsheetCornerTriangle: () => void;
  toggleSpreadsheetTopLeftIcon: () => void;
  toggleSpreadsheetIconDetached: () => void;
  setSpreadsheetIconDetachedPosition: (x: number, y: number) => void;
  setSpreadsheetIconFill: (color: string) => void;
  setSpreadsheetIconStroke: (color: string) => void;
  setSpreadsheetIconStrokeWidth: (width: number) => void;
  setSpreadsheetIconScale: (scale: number) => void;
  setSpreadsheetIconTriangleSize: (size: number) => void;
  setSpreadsheetIconOffsetX: (offset: number) => void;
  setSpreadsheetIconOffsetY: (offset: number) => void;
  setGraphType: (type: BuilderChartType) => void;
  setGraphTitle: (title: string) => void;
  setGraphData: (categories: string[], values: number[]) => void;
  setGraphLineStroke: (stroke: number) => void;
  setGraphBgColor: (color: string) => void;
  setGraphSeriesColor: (index: number, color: string) => void;
  setGraphSeriesMarker: (index: number, marker: MarkerShape) => void;
  setAllGraphSeriesMarker: (marker: MarkerShape) => void;
  toggleGraphSeriesFilled: (index: number) => void;
  setAllGraphSeriesFilled: (filled: boolean) => void;
  setGraphMarkerSize: (size: number) => void;
  toggleGraphSeriesVisible: (index: number) => void;
  setGraphPointCount: (count: number) => void;
  setGraphGridLineColor: (color: string) => void;
  setGraphGridLineStroke: (stroke: number) => void;
  setGraphGridLineCount: (count: number) => void;
  setGraphSecondaryGridLineCount: (count: number) => void;
  setGraphBaseLineColor: (color: string) => void;
  setGraphBaseLineStroke: (stroke: number) => void;
  setGraphBottomLineColor: (color: string) => void;
  setGraphBottomLineStroke: (stroke: number) => void;
  setGraphCategorySize: (size: number) => void;
  setGraphValueSize: (size: number) => void;
  setGraphValueColor: (color: string) => void;
  toggleGraphValueBold: () => void;
  toggleGraphValueItalic: () => void;
  toggleGraphTitle: () => void;
  toggleGraphLegend: () => void;
  toggleGraphGridLines: () => void;
  toggleGraphSecondaryGridLines: () => void;
  toggleGraphCategories: () => void;
  toggleGraphYLabels: () => void;
  setGraphBarStrokeColor: (color: string) => void;
  setGraphBarStrokeWidth: (width: number) => void;
  setGraphBarFillColor: (color: string) => void;
  setPaintColor: (color: string | null) => void;
  setTypingMode: (on: boolean) => void;
  setEditingCell: (key: string | null) => void;
  setTextBoxMode: (on: boolean) => void;
  setInteractiveChartMode: (on: boolean) => void;
  setGraphSeriesDataPoint: (seriesIndex: number, dataIndex: number, value: number) => void;
  setGraphValueAtIndex: (index: number, value: number) => void;
  addTextBox: (box: BuilderTextBox) => void;
  updateTextBoxContent: (id: string, content: string) => void;
  removeTextBox: (id: string) => void;
  moveTextBox: (id: string, x: number, y: number) => void;
  resizeTextBox: (id: string, x: number, y: number, width: number, height: number) => void;
  setEditingTextBox: (id: string | null) => void;
  setSelectedTextBox: (id: string | null) => void;
  setDrawingTextBox: (state: DrawingRect | null) => void;
  setDecoBoxMode: (on: boolean) => void;
  setDrawingDecoBox: (state: DrawingRect | null) => void;
  addDecoBox: (box: Omit<BuilderDecoBox, 'fillColor' | 'borderStyle' | 'borderColor' | 'borderStroke'> & Partial<Pick<BuilderDecoBox, 'fillColor' | 'borderStyle' | 'borderColor' | 'borderStroke'>>) => void;
  removeDecoBox: (id: string) => void;
  moveDecoBox: (id: string, x: number, y: number) => void;
  resizeDecoBox: (id: string, x: number, y: number, width: number, height: number) => void;
  updateDecoBoxStyle: (id: string, updates: Partial<Pick<BuilderDecoBox, 'fillColor' | 'borderStyle' | 'borderColor' | 'borderStroke'>>) => void;
  updateAllDecoBoxStyles: (updates: Partial<Pick<BuilderDecoBox, 'fillColor' | 'borderStyle' | 'borderColor' | 'borderStroke'>>) => void;
  setSelectedDecoBox: (id: string | null) => void;
  setDecoBoxDefaults: (updates: Partial<typeof DECO_BOX_DEFAULTS>) => void;
  setDrawingBox: (state: DrawingRect | null) => void;
  setBoxDrawn: (drawn: boolean) => void;
  setSelected: (selected: boolean) => void;
  setSelectedFreeDrawElement: (id: string | null) => void;
  setFreeDrawTool: (tool: FreeDrawToolType) => void;
  setFreeDrawColor: (color: string) => void;
  setFreeDrawFillColor: (color: string) => void;
  setFreeDrawStrokeWidth: (width: number) => void;
  toggleFreeDrawFilled: () => void;
  setFreeDrawing: (drawing: boolean) => void;
  addFreeDrawElement: (element: FreeDrawElement) => void;
  updateFreeDrawElement: (id: string, updates: Partial<FreeDrawElement>) => void;
  removeFreeDrawElement: (id: string) => void;
  clearAllFreeDrawElements: () => void;
  copySelectedElement: () => void;
  pasteElement: () => void;
  undo: () => void;
  redo: () => void;
  loadConfig: (config: BuilderBoxConfig) => void;
  applyColorPreset: (fill: string, light: string, dark: string) => void;
  savePreset: (name: string) => void;
  loadPreset: (name: string) => void;
  deletePreset: (name: string) => void;
  reset: () => void;
}

type BuilderStore = BuilderState & BuilderActions;

const DEFAULT_CONFIG: BuilderBoxConfig = {
  width: 882,
  height: 588,
  x: 120,
  y: 270,
  borderStyle: 'solid',
  borderColor: '#1C7844',
  borderStroke: 3,
  fillColor: '#FFFFFF',
  showResizeGrip: false,
  resizeGripColor: '#1C7844',
  resizeGripSize: 18,
  resizeGripOffsetX: 0,
  resizeGripOffsetY: 0,
  showCornerCircles: false,
  cornerCircleTopLeft: true,
  cornerCircleTopRight: true,
  cornerCircleBottomLeft: true,
  cornerCircleBottomRight: true,
  cornerCircleTopMid: true,
  cornerCircleRightMid: true,
  cornerCircleBottomMid: true,
  cornerCircleLeftMid: true,
  cornerCircleSize: 12,
  cornerCircleColor: '#1C7844',
  cornerCircleOutline: false,
  cornerCircleStrokeWidth: 3.5,
  showHandleArrow: false,
  handleArrowAnchor: 'topRight',
  handleArrowColor: '#1C7844',
  handleArrowSize: 40,
  handleArrowStrokeWidth: 2.5,
  mode: 'spreadsheet',
  typography: {
    fontSize: 12,
    fontColor: '#212121',
    bold: false,
    italic: false,
    fontFamily: 'segoe',
    textAlign: 'left',
  },
  spreadsheetRows: 0,
  spreadsheetCols: 0,
  spreadsheetData: {},
  spreadsheetCellColors: {},
  spreadsheetCellOpacity: 1,
  spreadsheetShowCellLines: true,
  spreadsheetCellLineColor: '#C8E6C9',
  spreadsheetCellLineWidth: 1,
  spreadsheetShowLetters: false,
  spreadsheetLetterColor: '#1C7844',
  spreadsheetLetterSize: 13,
  spreadsheetShowNumbers: false,
  spreadsheetNumberColor: '#1C7844',
  spreadsheetNumberSize: 13,
  spreadsheetShowCornerTriangle: false,
  spreadsheetShowTopLeftIcon: false,
  spreadsheetIconDetached: false,
  spreadsheetIconDetachedX: 200,
  spreadsheetIconDetachedY: 200,
  spreadsheetIconFill: '#C5E1A5',
  spreadsheetIconStroke: '#1C7844',
  spreadsheetIconStrokeWidth: 3,
  spreadsheetIconScale: 1,
  spreadsheetIconTriangleSize: 1,
  spreadsheetIconOffsetX: 0,
  spreadsheetIconOffsetY: 0,
  textBoxes: [],
  decoBoxes: [],
  freeDrawElements: [],
  graphType: 'none',
  graphTitle: '',
  graphCategories: ['12/21', '1/21', '2/21', '3/21', '4/21', '5/21', '6/21'],
  graphValues: [-5000, -2000, 15000, 35000, 25000, 45000, 35000],
  graphSeries: [
    { label: 'Category 1', data: [-5000, -2000, 15000, 35000, 25000, 45000, 35000], color: '#1C7844', marker: 'circle', filled: true, visible: true },
    { label: 'Category 2', data: [0, 28000, 59000, 45000, 48000, 55000, 62000], color: '#81C784', marker: 'square', filled: true, visible: true },
    { label: 'Category 3', data: [8000, 32000, 35000, 48000, 30000, 65000, 75000], color: '#B3E5FC', marker: 'triangle', filled: true, visible: true },
  ],
  graphMarkerSize: 8,
  graphLineStroke: 3.5,
  graphBgColor: '#FFFFFF',
  graphGridLineColor: '#81C784',
  graphGridLineStroke: 1,
  graphGridLineCount: 5,
  graphSecondaryGridLineCount: 5,
  graphBaseLineColor: '#1C7844',
  graphBaseLineStroke: 1.5,
  graphBottomLineColor: '#1C7844',
  graphBottomLineStroke: 1.5,
  graphCategorySize: 10,
  graphValueSize: 10,
  graphValueColor: '#1C7844',
  graphValueBold: false,
  graphValueItalic: false,
  graphShowTitle: false,
  graphShowLegend: true,
  graphShowGridLines: true,
  graphShowSecondaryGridLines: false,
  graphShowCategories: true,
  graphShowYLabels: true,
  graphBarStrokeColor: 'none',
  graphBarStrokeWidth: 0,
  graphBarFillColor: '',
};

interface ChartTypeDefaults {
  title: string;
  categories: string[];
  values: number[];
  series: GraphSeries[];
}

const CHART_TYPE_DEFAULTS: Record<BuilderChartType, ChartTypeDefaults> = {
  none: {
    title: '',
    categories: [],
    values: [],
    series: [],
  },
  line: {
    title: '',
    categories: ['12/21', '1/21', '2/21', '3/21', '4/21', '5/21', '6/21'],
    values: [-5000, -2000, 15000, 35000, 25000, 45000, 35000],
    series: [
      { label: 'Category 1', data: [-5000, -2000, 15000, 35000, 25000, 45000, 35000], color: '#1C7844', marker: 'circle', filled: true, visible: true },
      { label: 'Category 2', data: [0, 28000, 59000, 45000, 48000, 55000, 62000], color: '#81C784', marker: 'square', filled: true, visible: true },
      { label: 'Category 3', data: [8000, 32000, 35000, 48000, 30000, 65000, 75000], color: '#B3E5FC', marker: 'triangle', filled: true, visible: true },
    ],
  },
  bar: {
    title: 'Comparison',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    values: [18, 32, 26, 41],
    series: [],
  },
  pie: {
    title: 'Distribution',
    categories: ['Segment A', 'Segment B', 'Segment C'],
    values: [45, 30, 25],
    series: [],
  },
  donut: {
    title: 'Breakdown',
    categories: ['Category 1', 'Category 2', 'Category 3', 'Category 4'],
    values: [35, 25, 22, 18],
    series: [],
  },
  area: {
    title: 'Growth',
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    values: [8, 15, 12, 22, 28],
    series: [],
  },
  freedraw: {
    title: '',
    categories: [],
    values: [],
    series: [],
  },
};

/* ── Undo / Redo infrastructure ─────────────────────── */

const MAX_UNDO = 30;
const UNDO_DEBOUNCE_MS = 400;
let _pendingSnapshot: UndoSnapshot | null = null;
let _debounceTimer: ReturnType<typeof setTimeout> | null = null;
let _isUndoRedoing = false;

function flushPendingSnapshot() {
  if (_debounceTimer) { clearTimeout(_debounceTimer); _debounceTimer = null; }
  if (_pendingSnapshot) {
    const s = useBuilderStore.getState();
    const stack = [...s._undoStack, _pendingSnapshot];
    if (stack.length > MAX_UNDO) stack.shift();
    useBuilderStore.setState({ _undoStack: stack, _redoStack: [] });
    _pendingSnapshot = null;
  }
}

export const useBuilderStore = create<BuilderStore>((set, get) => ({
  config: { ...DEFAULT_CONFIG, typography: { ...DEFAULT_CONFIG.typography }, spreadsheetData: {} },
  selected: false,
  presets: [],
  paintColor: null,
  typingMode: false,
  editingCell: null,
  textBoxMode: false,
  editingTextBox: null,
  selectedTextBox: null,
  drawingTextBox: null,
  interactiveChartMode: false,
  decoBoxMode: false,
  drawingDecoBox: null,
  selectedDecoBox: null,
  decoBoxDefaults: { ...DECO_BOX_DEFAULTS },
  boxDrawn: false,
  drawingBox: null,
  freeDrawTool: 'pencil' as FreeDrawToolType,
  freeDrawColor: '#1C7844',
  freeDrawFillColor: '#1B5E20',
  freeDrawStrokeWidth: 3,
  freeDrawFilled: false,
  freeDrawing: false,
  selectedFreeDrawElement: null,
  clipboard: null,
  _undoStack: [],
  _redoStack: [],

  setDimensions: (width, height) =>
    set((s) => ({ config: { ...s.config, width, height } })),

  setPosition: (x, y) =>
    set((s) => ({ config: { ...s.config, x, y } })),

  setBorderStyle: (borderStyle) =>
    set((s) => ({ config: { ...s.config, borderStyle } })),

  setBorderColor: (borderColor) =>
    set((s) => ({ config: { ...s.config, borderColor } })),

  setBorderStroke: (borderStroke) =>
    set((s) => ({ config: { ...s.config, borderStroke } })),

  setFillColor: (fillColor) =>
    set((s) => ({ config: { ...s.config, fillColor } })),

  toggleResizeGrip: () =>
    set((s) => ({ config: { ...s.config, showResizeGrip: !s.config.showResizeGrip } })),

  setResizeGripColor: (resizeGripColor) =>
    set((s) => ({ config: { ...s.config, resizeGripColor } })),

  setResizeGripSize: (resizeGripSize) =>
    set((s) => ({ config: { ...s.config, resizeGripSize } })),

  setResizeGripOffsetX: (resizeGripOffsetX) =>
    set((s) => ({ config: { ...s.config, resizeGripOffsetX } })),

  setResizeGripOffsetY: (resizeGripOffsetY) =>
    set((s) => ({ config: { ...s.config, resizeGripOffsetY } })),

  toggleCornerCircles: () =>
    set((s) => ({ config: { ...s.config, showCornerCircles: !s.config.showCornerCircles } })),

  toggleCornerCircle: (corner) =>
    set((s) => {
      const key = `cornerCircle${corner.charAt(0).toUpperCase()}${corner.slice(1)}` as
        | 'cornerCircleTopLeft'
        | 'cornerCircleTopRight'
        | 'cornerCircleBottomLeft'
        | 'cornerCircleBottomRight'
        | 'cornerCircleTopMid'
        | 'cornerCircleRightMid'
        | 'cornerCircleBottomMid'
        | 'cornerCircleLeftMid';
      return { config: { ...s.config, [key]: !s.config[key] } };
    }),

  setAllCornerCircles: (on) =>
    set((s) => ({
      config: {
        ...s.config,
        cornerCircleTopLeft: on,
        cornerCircleTopRight: on,
        cornerCircleBottomLeft: on,
        cornerCircleBottomRight: on,
        cornerCircleTopMid: on,
        cornerCircleRightMid: on,
        cornerCircleBottomMid: on,
        cornerCircleLeftMid: on,
      },
    })),

  setCornerCircleSize: (cornerCircleSize) =>
    set((s) => ({ config: { ...s.config, cornerCircleSize } })),

  setCornerCircleColor: (cornerCircleColor) =>
    set((s) => ({ config: { ...s.config, cornerCircleColor } })),

  toggleCornerCircleOutline: () =>
    set((s) => ({ config: { ...s.config, cornerCircleOutline: !s.config.cornerCircleOutline } })),

  setCornerCircleStrokeWidth: (cornerCircleStrokeWidth) =>
    set((s) => ({ config: { ...s.config, cornerCircleStrokeWidth } })),

  toggleHandleArrow: () =>
    set((s) => ({ config: { ...s.config, showHandleArrow: !s.config.showHandleArrow } })),

  setHandleArrowAnchor: (handleArrowAnchor) =>
    set((s) => ({ config: { ...s.config, handleArrowAnchor } })),

  setHandleArrowColor: (handleArrowColor) =>
    set((s) => ({ config: { ...s.config, handleArrowColor } })),

  setHandleArrowSize: (handleArrowSize) =>
    set((s) => ({ config: { ...s.config, handleArrowSize } })),

  setHandleArrowStrokeWidth: (handleArrowStrokeWidth) =>
    set((s) => ({ config: { ...s.config, handleArrowStrokeWidth } })),

  setMode: (mode) =>
    set((s) => ({
      config: { ...s.config, mode },
      boxDrawn: mode === 'none' ? false : s.boxDrawn,
      drawingBox: null,
    })),

  setTypography: (updates) =>
    set((s) => ({
      config: {
        ...s.config,
        typography: { ...s.config.typography, ...updates },
      },
    })),

  setSpreadsheetSize: (spreadsheetRows, spreadsheetCols) =>
    set((s) => ({ config: { ...s.config, spreadsheetRows, spreadsheetCols, spreadsheetData: {} } })),

  setSpreadsheetCell: (key, value) =>
    set((s) => ({
      config: {
        ...s.config,
        spreadsheetData: { ...s.config.spreadsheetData, [key]: value },
      },
    })),

  setSpreadsheetCellColor: (key, color) =>
    set((s) => ({
      config: {
        ...s.config,
        spreadsheetCellColors: { ...s.config.spreadsheetCellColors, [key]: color },
      },
    })),

  clearSpreadsheetCellColor: (key) =>
    set((s) => {
      const updated = { ...s.config.spreadsheetCellColors };
      delete updated[key];
      return { config: { ...s.config, spreadsheetCellColors: updated } };
    }),

  clearAllSpreadsheetCellColors: () =>
    set((s) => ({ config: { ...s.config, spreadsheetCellColors: {} } })),

  setSpreadsheetCellOpacity: (spreadsheetCellOpacity) =>
    set((s) => ({ config: { ...s.config, spreadsheetCellOpacity } })),

  toggleSpreadsheetCellLines: () =>
    set((s) => ({ config: { ...s.config, spreadsheetShowCellLines: !s.config.spreadsheetShowCellLines } })),

  setSpreadsheetCellLineColor: (spreadsheetCellLineColor) =>
    set((s) => ({ config: { ...s.config, spreadsheetCellLineColor } })),

  setSpreadsheetCellLineWidth: (spreadsheetCellLineWidth) =>
    set((s) => ({ config: { ...s.config, spreadsheetCellLineWidth } })),

  toggleSpreadsheetLetters: () =>
    set((s) => ({ config: { ...s.config, spreadsheetShowLetters: !s.config.spreadsheetShowLetters } })),

  setSpreadsheetLetterColor: (spreadsheetLetterColor) =>
    set((s) => ({ config: { ...s.config, spreadsheetLetterColor } })),

  setSpreadsheetLetterSize: (spreadsheetLetterSize) =>
    set((s) => ({ config: { ...s.config, spreadsheetLetterSize } })),

  toggleSpreadsheetNumbers: () =>
    set((s) => ({ config: { ...s.config, spreadsheetShowNumbers: !s.config.spreadsheetShowNumbers } })),

  setSpreadsheetNumberColor: (spreadsheetNumberColor) =>
    set((s) => ({ config: { ...s.config, spreadsheetNumberColor } })),

  setSpreadsheetNumberSize: (spreadsheetNumberSize) =>
    set((s) => ({ config: { ...s.config, spreadsheetNumberSize } })),

  toggleSpreadsheetCornerTriangle: () =>
    set((s) => ({ config: { ...s.config, spreadsheetShowCornerTriangle: !s.config.spreadsheetShowCornerTriangle } })),

  toggleSpreadsheetTopLeftIcon: () =>
    set((s) => ({ config: { ...s.config, spreadsheetShowTopLeftIcon: !s.config.spreadsheetShowTopLeftIcon } })),

  toggleSpreadsheetIconDetached: () =>
    set((s) => ({ config: { ...s.config, spreadsheetIconDetached: !s.config.spreadsheetIconDetached } })),

  setSpreadsheetIconDetachedPosition: (spreadsheetIconDetachedX, spreadsheetIconDetachedY) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconDetachedX, spreadsheetIconDetachedY } })),

  setSpreadsheetIconFill: (spreadsheetIconFill) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconFill } })),

  setSpreadsheetIconStroke: (spreadsheetIconStroke) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconStroke } })),

  setSpreadsheetIconStrokeWidth: (spreadsheetIconStrokeWidth) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconStrokeWidth } })),

  setSpreadsheetIconScale: (spreadsheetIconScale) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconScale } })),

  setSpreadsheetIconTriangleSize: (spreadsheetIconTriangleSize) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconTriangleSize } })),

  setSpreadsheetIconOffsetX: (spreadsheetIconOffsetX) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconOffsetX } })),

  setSpreadsheetIconOffsetY: (spreadsheetIconOffsetY) =>
    set((s) => ({ config: { ...s.config, spreadsheetIconOffsetY } })),

  setGraphType: (graphType) =>
    set((s) => {
      const defaults = CHART_TYPE_DEFAULTS[graphType];
      return {
        interactiveChartMode: false,
        freeDrawing: false,
        selectedFreeDrawElement: null,
        config: {
          ...s.config,
          graphType,
          graphTitle: defaults.title,
          graphCategories: [...defaults.categories],
          graphValues: [...defaults.values],
          graphSeries: defaults.series.map((sr) => ({ ...sr, data: [...sr.data] })),
          graphShowTitle: !!defaults.title,
        },
      };
    }),

  setGraphTitle: (graphTitle) =>
    set((s) => ({ config: { ...s.config, graphTitle } })),

  setGraphData: (graphCategories, graphValues) =>
    set((s) => ({ config: { ...s.config, graphCategories, graphValues } })),

  setGraphLineStroke: (graphLineStroke) =>
    set((s) => ({ config: { ...s.config, graphLineStroke } })),

  setGraphBgColor: (graphBgColor) =>
    set((s) => ({ config: { ...s.config, graphBgColor } })),

  setGraphSeriesColor: (index, color) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr, i) =>
          i === index ? { ...sr, color } : sr,
        ),
      },
    })),

  setGraphSeriesMarker: (index, marker) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr, i) =>
          i === index ? { ...sr, marker } : sr,
        ),
      },
    })),

  setAllGraphSeriesMarker: (marker) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr) => ({ ...sr, marker })),
      },
    })),

  toggleGraphSeriesFilled: (index) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr, i) =>
          i === index ? { ...sr, filled: !sr.filled } : sr,
        ),
      },
    })),

  setAllGraphSeriesFilled: (filled) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr) => ({ ...sr, filled })),
      },
    })),

  setGraphMarkerSize: (graphMarkerSize) =>
    set((s) => ({ config: { ...s.config, graphMarkerSize } })),

  toggleGraphSeriesVisible: (index) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr, i) =>
          i === index ? { ...sr, visible: !sr.visible } : sr,
        ),
      },
    })),

  setGraphPointCount: (count) =>
    set((s) => {
      const cats = s.config.graphCategories;
      const vals = s.config.graphValues;
      let newCats: string[];
      let newVals: number[];
      if (count <= cats.length) {
        newCats = cats.slice(0, count);
        newVals = vals.slice(0, count);
      } else {
        newCats = [...cats];
        newVals = [...vals];
        // Try to continue the date pattern from existing categories
        const lastCat = cats[cats.length - 1];
        const dateMatch = lastCat.match(/^(\d{1,2})\/(\d{2,4})$/);
        let nextMonth = 0;
        let nextYear = 0;
        let isDatePattern = false;
        if (dateMatch) {
          nextMonth = parseInt(dateMatch[1], 10);
          nextYear = parseInt(dateMatch[2], 10);
          isDatePattern = true;
        }
        for (let i = cats.length; i < count; i++) {
          if (isDatePattern) {
            nextMonth++;
            if (nextMonth > 12) {
              nextMonth = 1;
              nextYear++;
            }
            let label = `${nextMonth}/${nextYear}`;
            // Ensure unique — increment year if duplicate exists
            while (newCats.includes(label)) {
              nextYear++;
              label = `${nextMonth}/${nextYear}`;
            }
            newCats.push(label);
          } else {
            newCats.push(String(i + 1));
          }
          newVals.push(Math.floor(Math.random() * 41) + 10);
        }
      }
      const newSeries = s.config.graphSeries.map((sr) => {
        let data: number[];
        if (count <= sr.data.length) {
          data = sr.data.slice(0, count);
        } else {
          data = [...sr.data];
          for (let i = sr.data.length; i < count; i++) {
            data.push(Math.floor(Math.random() * 60000) + 5000);
          }
        }
        return { ...sr, data };
      });
      return {
        config: {
          ...s.config,
          graphCategories: newCats,
          graphValues: newVals,
          graphSeries: newSeries,
        },
      };
    }),

  setGraphGridLineColor: (graphGridLineColor) =>
    set((s) => ({ config: { ...s.config, graphGridLineColor } })),

  setGraphGridLineStroke: (graphGridLineStroke) =>
    set((s) => ({ config: { ...s.config, graphGridLineStroke } })),

  setGraphGridLineCount: (graphGridLineCount) =>
    set((s) => ({ config: { ...s.config, graphGridLineCount } })),

  setGraphSecondaryGridLineCount: (graphSecondaryGridLineCount) =>
    set((s) => ({ config: { ...s.config, graphSecondaryGridLineCount } })),

  setGraphBaseLineColor: (graphBaseLineColor) =>
    set((s) => ({ config: { ...s.config, graphBaseLineColor } })),

  setGraphBaseLineStroke: (graphBaseLineStroke) =>
    set((s) => ({ config: { ...s.config, graphBaseLineStroke } })),

  setGraphBottomLineColor: (graphBottomLineColor) =>
    set((s) => ({ config: { ...s.config, graphBottomLineColor } })),

  setGraphBottomLineStroke: (graphBottomLineStroke) =>
    set((s) => ({ config: { ...s.config, graphBottomLineStroke } })),

  setGraphCategorySize: (graphCategorySize) =>
    set((s) => ({ config: { ...s.config, graphCategorySize } })),

  setGraphValueSize: (graphValueSize) =>
    set((s) => ({ config: { ...s.config, graphValueSize } })),

  setGraphValueColor: (graphValueColor) =>
    set((s) => ({ config: { ...s.config, graphValueColor } })),

  toggleGraphValueBold: () =>
    set((s) => ({ config: { ...s.config, graphValueBold: !s.config.graphValueBold } })),

  toggleGraphValueItalic: () =>
    set((s) => ({ config: { ...s.config, graphValueItalic: !s.config.graphValueItalic } })),

  toggleGraphTitle: () =>
    set((s) => ({ config: { ...s.config, graphShowTitle: !s.config.graphShowTitle } })),

  toggleGraphLegend: () =>
    set((s) => ({ config: { ...s.config, graphShowLegend: !s.config.graphShowLegend } })),

  toggleGraphGridLines: () =>
    set((s) => ({ config: { ...s.config, graphShowGridLines: !s.config.graphShowGridLines } })),

  toggleGraphSecondaryGridLines: () =>
    set((s) => ({ config: { ...s.config, graphShowSecondaryGridLines: !s.config.graphShowSecondaryGridLines } })),

  toggleGraphCategories: () =>
    set((s) => ({ config: { ...s.config, graphShowCategories: !s.config.graphShowCategories } })),

  toggleGraphYLabels: () =>
    set((s) => ({ config: { ...s.config, graphShowYLabels: !s.config.graphShowYLabels } })),

  setGraphBarStrokeColor: (color) =>
    set((s) => ({ config: { ...s.config, graphBarStrokeColor: color } })),

  setGraphBarStrokeWidth: (width) =>
    set((s) => ({ config: { ...s.config, graphBarStrokeWidth: width } })),

  setGraphBarFillColor: (color) =>
    set((s) => ({ config: { ...s.config, graphBarFillColor: color } })),

  setPaintColor: (paintColor) => set({ paintColor }),

  setTypingMode: (on) => set({ typingMode: on, editingCell: null, textBoxMode: false, interactiveChartMode: false, decoBoxMode: false }),

  setEditingCell: (editingCell) => set({ editingCell }),

  setTextBoxMode: (on) => set({ textBoxMode: on, typingMode: false, editingTextBox: null, drawingTextBox: null, interactiveChartMode: false, decoBoxMode: false }),

  setInteractiveChartMode: (on) => set({ interactiveChartMode: on, typingMode: false, textBoxMode: false, editingTextBox: null, drawingTextBox: null, decoBoxMode: false }),

  setDecoBoxMode: (on) => set({ decoBoxMode: on, typingMode: false, textBoxMode: false, editingTextBox: null, drawingTextBox: null, interactiveChartMode: false, drawingDecoBox: null }),

  setGraphSeriesDataPoint: (seriesIndex, dataIndex, value) =>
    set((s) => ({
      config: {
        ...s.config,
        graphSeries: s.config.graphSeries.map((sr, i) =>
          i === seriesIndex
            ? { ...sr, data: sr.data.map((d, j) => (j === dataIndex ? value : d)) }
            : sr,
        ),
      },
    })),

  setGraphValueAtIndex: (index, value) =>
    set((s) => ({
      config: {
        ...s.config,
        graphValues: s.config.graphValues.map((v, i) => (i === index ? value : v)),
      },
    })),

  addTextBox: (box) =>
    set((s) => ({ config: { ...s.config, textBoxes: [...s.config.textBoxes, box] } })),

  updateTextBoxContent: (id, content) =>
    set((s) => ({
      config: {
        ...s.config,
        textBoxes: s.config.textBoxes.map((tb) => (tb.id === id ? { ...tb, content } : tb)),
      },
    })),

  removeTextBox: (id) =>
    set((s) => ({
      config: {
        ...s.config,
        textBoxes: s.config.textBoxes.filter((tb) => tb.id !== id),
      },
    })),

  moveTextBox: (id, x, y) =>
    set((s) => ({
      config: {
        ...s.config,
        textBoxes: s.config.textBoxes.map((tb) => (tb.id === id ? { ...tb, x, y } : tb)),
      },
    })),

  resizeTextBox: (id, x, y, width, height) =>
    set((s) => ({
      config: {
        ...s.config,
        textBoxes: s.config.textBoxes.map((tb) => (tb.id === id ? { ...tb, x, y, width, height } : tb)),
      },
    })),

  setEditingTextBox: (editingTextBox) => set({ editingTextBox, selectedTextBox: editingTextBox }),

  setSelectedTextBox: (selectedTextBox) => set({ selectedTextBox }),

  setDrawingTextBox: (drawingTextBox) => set({ drawingTextBox }),

  setDrawingDecoBox: (drawingDecoBox) => set({ drawingDecoBox }),

  addDecoBox: (box) =>
    set((s) => ({ config: { ...s.config, decoBoxes: [...s.config.decoBoxes, { ...s.decoBoxDefaults, ...box }] } })),

  removeDecoBox: (id) =>
    set((s) => ({
      config: { ...s.config, decoBoxes: s.config.decoBoxes.filter((db) => db.id !== id) },
    })),

  moveDecoBox: (id, x, y) =>
    set((s) => ({
      config: { ...s.config, decoBoxes: s.config.decoBoxes.map((db) => (db.id === id ? { ...db, x, y } : db)) },
    })),

  resizeDecoBox: (id, x, y, width, height) =>
    set((s) => ({
      config: { ...s.config, decoBoxes: s.config.decoBoxes.map((db) => (db.id === id ? { ...db, x, y, width, height } : db)) },
    })),

  updateDecoBoxStyle: (id, updates) =>
    set((s) => ({
      config: { ...s.config, decoBoxes: s.config.decoBoxes.map((db) => (db.id === id ? { ...db, ...updates } : db)) },
    })),

  updateAllDecoBoxStyles: (updates) =>
    set((s) => ({
      decoBoxDefaults: { ...s.decoBoxDefaults, ...updates },
      config: { ...s.config, decoBoxes: s.config.decoBoxes.map((db) => ({ ...db, ...updates })) },
    })),

  setSelectedDecoBox: (selectedDecoBox) => set({ selectedDecoBox }),

  setDecoBoxDefaults: (updates) =>
    set((s) => ({ decoBoxDefaults: { ...s.decoBoxDefaults, ...updates } })),

  setDrawingBox: (drawingBox) => set({ drawingBox }),

  setBoxDrawn: (boxDrawn) => set({ boxDrawn }),

  setSelected: (selected) => set({ selected }),

  setSelectedFreeDrawElement: (selectedFreeDrawElement) => set({ selectedFreeDrawElement }),

  setFreeDrawTool: (freeDrawTool) => set({ freeDrawTool, selectedFreeDrawElement: null }),

  setFreeDrawColor: (freeDrawColor) => set({ freeDrawColor }),

  setFreeDrawFillColor: (freeDrawFillColor) => set({ freeDrawFillColor }),

  setFreeDrawStrokeWidth: (freeDrawStrokeWidth) => set({ freeDrawStrokeWidth }),

  toggleFreeDrawFilled: () => set((s) => ({ freeDrawFilled: !s.freeDrawFilled })),

  setFreeDrawing: (freeDrawing) => set({ freeDrawing }),

  addFreeDrawElement: (element) =>
    set((s) => ({ config: { ...s.config, freeDrawElements: [...s.config.freeDrawElements, element] } })),

  updateFreeDrawElement: (id, updates) =>
    set((s) => ({
      config: {
        ...s.config,
        freeDrawElements: s.config.freeDrawElements.map((el) =>
          el.id === id ? { ...el, ...updates } as FreeDrawElement : el,
        ),
      },
    })),

  removeFreeDrawElement: (id) =>
    set((s) => ({
      config: { ...s.config, freeDrawElements: s.config.freeDrawElements.filter((el) => el.id !== id) },
    })),

  clearAllFreeDrawElements: () =>
    set((s) => ({ config: { ...s.config, freeDrawElements: [] } })),

  copySelectedElement: () =>
    set((s) => {
      if (s.selectedFreeDrawElement) {
        const el = s.config.freeDrawElements.find((e) => e.id === s.selectedFreeDrawElement);
        if (el) return { clipboard: { type: 'freeDraw', data: structuredClone(el) } };
      } else if (s.selectedDecoBox) {
        const db = s.config.decoBoxes.find((b) => b.id === s.selectedDecoBox);
        if (db) return { clipboard: { type: 'decoBox', data: structuredClone(db) } };
      } else if (s.selectedTextBox) {
        const tb = s.config.textBoxes.find((b) => b.id === s.selectedTextBox);
        if (tb) return { clipboard: { type: 'textBox', data: structuredClone(tb) } };
      }
      return {};
    }),

  pasteElement: () =>
    set((s) => {
      if (!s.clipboard) return {};
      const OFFSET = 20;
      const { type, data } = s.clipboard;

      if (type === 'textBox') {
        const newId = `tb-${Date.now()}`;
        const newBox: BuilderTextBox = { ...data, id: newId, x: data.x + OFFSET, y: data.y + OFFSET };
        return {
          config: { ...s.config, textBoxes: [...s.config.textBoxes, newBox] },
          clipboard: { type: 'textBox', data: { ...newBox } },
          selectedTextBox: newId,
          selectedDecoBox: null,
          selectedFreeDrawElement: null,
        };
      }

      if (type === 'decoBox') {
        const newId = `db-${Date.now()}`;
        const newBox: BuilderDecoBox = { ...data, id: newId, x: data.x + OFFSET, y: data.y + OFFSET };
        return {
          config: { ...s.config, decoBoxes: [...s.config.decoBoxes, newBox] },
          clipboard: { type: 'decoBox', data: { ...newBox } },
          selectedDecoBox: newId,
          selectedTextBox: null,
          selectedFreeDrawElement: null,
        };
      }

      if (type === 'freeDraw') {
        const newId = `fd-${Date.now()}`;
        let newEl: FreeDrawElement;
        switch (data.type) {
          case 'rect':
            newEl = { ...data, id: newId, x: data.x + OFFSET, y: data.y + OFFSET };
            break;
          case 'circle':
          case 'triangle':
            newEl = { ...data, id: newId, cx: data.cx + OFFSET, cy: data.cy + OFFSET };
            break;
          case 'line':
            newEl = { ...data, id: newId, x1: data.x1 + OFFSET, y1: data.y1 + OFFSET, x2: data.x2 + OFFSET, y2: data.y2 + OFFSET };
            break;
          case 'path':
            newEl = {
              ...data,
              id: newId,
              d: data.d.replace(/([ML])\s*([\d.-]+),([\d.-]+)/g, (_, cmd, xStr, yStr) =>
                `${cmd}${(parseFloat(xStr) + OFFSET).toFixed(1)},${(parseFloat(yStr) + OFFSET).toFixed(1)}`
              ),
            };
            break;
          default:
            return {};
        }
        return {
          config: { ...s.config, freeDrawElements: [...s.config.freeDrawElements, newEl] },
          clipboard: { type: 'freeDraw', data: { ...newEl } },
          selectedFreeDrawElement: newId,
          selectedTextBox: null,
          selectedDecoBox: null,
        };
      }

      return {};
    }),

  undo: () => {
    _isUndoRedoing = true;
    try {
      flushPendingSnapshot();
      const s = get();
      if (s._undoStack.length === 0) return;
      const stack = [...s._undoStack];
      const prev = stack.pop()!;
      set({
        _undoStack: stack,
        _redoStack: [...s._redoStack, { config: structuredClone(s.config), boxDrawn: s.boxDrawn }],
        config: structuredClone(prev.config),
        boxDrawn: prev.boxDrawn,
        selected: false,
        selectedTextBox: null,
        selectedDecoBox: null,
        selectedFreeDrawElement: null,
        editingTextBox: null,
        editingCell: null,
      });
    } finally {
      _isUndoRedoing = false;
    }
  },

  redo: () => {
    _isUndoRedoing = true;
    try {
      const s = get();
      if (s._redoStack.length === 0) return;
      const stack = [...s._redoStack];
      const next = stack.pop()!;
      set({
        _redoStack: stack,
        _undoStack: [...s._undoStack, { config: structuredClone(s.config), boxDrawn: s.boxDrawn }],
        config: structuredClone(next.config),
        boxDrawn: next.boxDrawn,
        selected: false,
        selectedTextBox: null,
        selectedDecoBox: null,
        selectedFreeDrawElement: null,
        editingTextBox: null,
        editingCell: null,
      });
    } finally {
      _isUndoRedoing = false;
    }
  },

  loadConfig: (config) =>
    set({
      config: {
        ...config,
        typography: { ...config.typography },
        spreadsheetData: { ...config.spreadsheetData },
        spreadsheetCellColors: { ...config.spreadsheetCellColors },
        textBoxes: [...(config.textBoxes || [])],
        decoBoxes: [...(config.decoBoxes || [])],
        freeDrawElements: [...(config.freeDrawElements || [])],
        graphSeries: config.graphSeries.map((sr) => ({ ...sr, data: [...sr.data] })),
      },
      boxDrawn: config.mode !== 'none',
      selected: false,
      drawingBox: null,
    }),

  applyColorPreset: (fill, light, dark) =>
    set((s) => {
      // Remap painted cell colors by brightness
      const remapCell = (hex: string): string => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000 / 255;
        if (brightness < 0.4) return dark;
        if (brightness < 0.95) return light;
        return fill;
      };
      const remappedCellColors = Object.fromEntries(
        Object.entries(s.config.spreadsheetCellColors).map(([k, c]) => [k, remapCell(c)]),
      );
      return {
        config: {
          ...s.config,
          fillColor: fill,
          borderColor: dark,
          spreadsheetCellLineColor: light,
          spreadsheetLetterColor: dark,
          spreadsheetNumberColor: dark,
          spreadsheetCellColors: remappedCellColors,
          spreadsheetIconFill: fill,
          spreadsheetIconStroke: dark,
          graphBaseLineColor: dark,
          graphBottomLineColor: dark,
          graphValueColor: dark,
          graphGridLineColor: light,
          graphSeries: s.config.graphSeries.map((sr, i) =>
            i === 0 ? { ...sr, color: dark } : i === 1 ? { ...sr, color: light } : sr,
          ),
          decoBoxes: s.config.decoBoxes.map((db) => ({ ...db, borderColor: dark, fillColor: fill })),
        },
        freeDrawColor: dark,
        decoBoxDefaults: { ...s.decoBoxDefaults, borderColor: dark, fillColor: fill },
      };
    }),

  savePreset: (name) =>
    set((s) => {
      const existing = s.presets.filter((p) => p.name !== name);
      return {
        presets: [
          ...existing,
          { name, config: { ...s.config, typography: { ...s.config.typography }, spreadsheetData: { ...s.config.spreadsheetData }, spreadsheetCellColors: { ...s.config.spreadsheetCellColors }, textBoxes: [...s.config.textBoxes], decoBoxes: [...s.config.decoBoxes], freeDrawElements: [...s.config.freeDrawElements] } },
        ],
      };
    }),

  loadPreset: (name) =>
    set((s) => {
      const preset = s.presets.find((p) => p.name === name);
      if (!preset) return s;
      return {
        config: { ...preset.config, typography: { ...preset.config.typography }, spreadsheetData: { ...preset.config.spreadsheetData }, spreadsheetCellColors: { ...preset.config.spreadsheetCellColors }, textBoxes: [...(preset.config.textBoxes || [])], decoBoxes: (preset.config.decoBoxes || []).map((db) => ({ ...DECO_BOX_DEFAULTS, ...db })), freeDrawElements: [...(preset.config.freeDrawElements || [])] },
        boxDrawn: preset.config.mode !== 'none',
        selected: false,
        drawingBox: null,
      };
    }),

  deletePreset: (name) =>
    set((s) => ({ presets: s.presets.filter((p) => p.name !== name) })),

  reset: () =>
    set({
      config: { ...DEFAULT_CONFIG, typography: { ...DEFAULT_CONFIG.typography }, spreadsheetData: {}, textBoxes: [], decoBoxes: [], freeDrawElements: [] },
      selected: false,
      typingMode: false,
      editingCell: null,
      textBoxMode: false,
      editingTextBox: null,
      selectedTextBox: null,
      drawingTextBox: null,
      interactiveChartMode: false,
      decoBoxMode: false,
      drawingDecoBox: null,
      selectedDecoBox: null,
      decoBoxDefaults: { ...DECO_BOX_DEFAULTS },
      boxDrawn: false,
      drawingBox: null,
      freeDrawTool: 'pencil' as FreeDrawToolType,
      freeDrawColor: '#1C7844',
      freeDrawFillColor: '#1B5E20',
      freeDrawStrokeWidth: 3,
      freeDrawFilled: false,
      freeDrawing: false,
      selectedFreeDrawElement: null,
      clipboard: null,
      _undoStack: [],
      _redoStack: [],
    }),
}));

/* ── Auto-capture undo snapshots on config changes ──── */

useBuilderStore.subscribe((state, prevState) => {
  if (_isUndoRedoing) return;
  if (state.config === prevState.config) return;

  // Clear redo on new changes
  if (state._redoStack.length > 0) {
    useBuilderStore.setState({ _redoStack: [] });
  }

  // Capture previous config as a potential undo point
  if (!_pendingSnapshot) {
    _pendingSnapshot = { config: structuredClone(prevState.config), boxDrawn: prevState.boxDrawn };
  }

  if (_debounceTimer) clearTimeout(_debounceTimer);
  _debounceTimer = setTimeout(flushPendingSnapshot, UNDO_DEBOUNCE_MS);
});
