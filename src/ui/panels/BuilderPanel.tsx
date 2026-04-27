import { type FC, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useBuilderStore } from '@data/stores/builder.store.ts';
import { useUiStore } from '@data/stores/ui.store.ts';
import { ToggleSwitch } from '@ui/components/ToggleSwitch.tsx';
import { ColorSwatch } from '@ui/components/ColorSwatch.tsx';
import { ColorPickerButton } from '@ui/components/ColorPickerButton.tsx';
import { Dropdown } from '@ui/components/Dropdown.tsx';
import { RangeSlider } from '@ui/components/RangeSlider.tsx';
import { GradientPicker } from '@ui/components/GradientPicker.tsx';
import { useSwatchStore } from '@data/stores/swatch.store.ts';
import { GREEN, CHART_FILLS } from '@tokens/colors.ts';
import type { BuilderMode, BuilderChartType, BuilderBoxConfig, BorderStyle, BuilderFontFamily, BuilderTextAlign, FreeDrawToolType, MarkerShape } from '@data/models/builder.types.ts';
import styles from './BuilderPanel.module.css';

const ASPECT_RATIO_PRESETS = [
  { value: '21:9', label: '21:9', width: 1890, height: 810, iconW: 28, iconH: 12 },
  { value: '16:9', label: '16:9', width: 1440, height: 810, iconW: 26, iconH: 15 },
  { value: '4:3', label: '4:3', width: 1200, height: 900, iconW: 24, iconH: 18 },
  { value: '1:1', label: '1:1', width: 1125, height: 1125, iconW: 20, iconH: 20 },
  { value: '3:4', label: '3:4', width: 900, height: 1200, iconW: 15, iconH: 20 },
  { value: '9:16', label: '9:16', width: 810, height: 1440, iconW: 12, iconH: 22 },
];

const COLOR_SWATCHES = [
  '#FFFFFF',  // White
  '#F4F6F5',  // Off-white
  '#CDEA98',  // Light green
  '#1C7844',  // Dark green
  '#0A3A20',  // Deep green
];

const RED_SWATCHES = [
  '#EC6FA3',  // Pink
  '#FFF3E8',  // Cream
  '#FDB8A0',  // Melon
  '#FA946C',  // Tangerine
  '#E14C46',  // Poppy
  '#BE3231',  // Brick
  '#AC262F',  // Oxblood
  '#5E120D',  // Maroon
];

const ELEMENT_TYPE_OPTIONS = [
  { value: 'none', label: 'Select element type...' },
  { value: 'spreadsheet', label: 'Spread Sheet' },
  { value: 'graph', label: 'Chart' },
];

const BORDER_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'dashed-fill', label: 'Dashed Fill' },
];

const CHART_TYPES: { value: BuilderChartType; label: string; icon: ReactNode }[] = [
  {
    value: 'bar',
    label: 'Bar',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="4" y="14" width="5" height="10" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" />
        <rect x="11.5" y="8" width="5" height="16" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" />
        <rect x="19" y="4" width="5" height="20" rx="1" fill="currentColor" opacity="0.3" stroke="currentColor" />
      </svg>
    ),
  },
  {
    value: 'line',
    label: 'Line',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3,22 10,14 17,18 25,6" />
        <polyline points="20,6 25,6 25,11" />
      </svg>
    ),
  },
  {
    value: 'pie',
    label: 'Pie',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 4 A10 10 0 1 1 6 21" fill="currentColor" opacity="0.3" stroke="currentColor" />
        <path d="M14 4 L14 14 L6 21" stroke="currentColor" />
      </svg>
    ),
  },
  {
    value: 'donut',
    label: 'Donut',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="14" cy="14" r="10" opacity="0.3" fill="currentColor" stroke="currentColor" />
        <circle cx="14" cy="14" r="5" fill="white" stroke="currentColor" />
        <line x1="14" y1="4" x2="14" y2="9" stroke="white" strokeWidth="3" />
      </svg>
    ),
  },
  {
    value: 'area',
    label: 'Area',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 24 L3 18 L10 12 L17 16 L25 6 L25 24 Z" fill="currentColor" opacity="0.2" stroke="none" />
        <polyline points="3,18 10,12 17,16 25,6" stroke="currentColor" />
      </svg>
    ),
  },
  {
    value: 'freedraw',
    label: 'Free Draw',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 24 L4 20 L18 6 L22 10 L8 24 Z" fill="currentColor" opacity="0.15" />
        <path d="M4 24 L4 20 L18 6 L22 10 L8 24 Z" />
        <line x1="15" y1="9" x2="19" y2="13" />
      </svg>
    ),
  },
];

const FREE_DRAW_TOOLS: { value: FreeDrawToolType; label: string; icon: ReactNode }[] = [
  {
    value: 'select',
    label: 'Select',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3 L5 22 L11 16 L17 22 L20 19 L14 13 L22 13 Z" fill="currentColor" opacity="0.15" />
        <path d="M5 3 L5 22 L11 16 L17 22 L20 19 L14 13 L22 13 Z" />
      </svg>
    ),
  },
  {
    value: 'pencil',
    label: 'Pencil',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 24 L4 20 L18 6 L22 10 L8 24 Z" />
        <line x1="15" y1="9" x2="19" y2="13" />
      </svg>
    ),
  },
  {
    value: 'line',
    label: 'Line',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="4" y1="22" x2="24" y2="6" />
      </svg>
    ),
  },
  {
    value: 'rect',
    label: 'Rectangle',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="4" y="6" width="20" height="16" rx="1" fill="currentColor" opacity="0.1" />
      </svg>
    ),
  },
  {
    value: 'circle',
    label: 'Circle',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="14" cy="14" r="10" fill="currentColor" opacity="0.1" />
      </svg>
    ),
  },
  {
    value: 'triangle',
    label: 'Triangle',
    icon: (
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <polygon points="14,4 3,24 25,24" fill="currentColor" opacity="0.1" />
      </svg>
    ),
  },
];


const COLOR_PRESETS_3: { name: string; fill: string; light: string; dark: string }[] = [
  { name: 'M365 Classic', fill: '#FFFFFF', light: '#CDEA98', dark: '#1C7844' },
  { name: 'M365 Classic Dark', fill: '#CDEA98', light: '#1C7844', dark: '#0A3A20' },
  { name: 'M365 Vivid', fill: '#FFFFFF', light: '#7DD85F', dark: '#276828' },
  { name: 'M365 Vivid Dark', fill: '#7DD85F', light: '#276828', dark: '#164818' },
  { name: 'M365 Bold', fill: '#FFFFFF', light: '#1C7844', dark: '#0A3A20' },
  { name: 'M365 Bold Dark', fill: '#1C7844', light: '#0A3A20', dark: '#071E10' },
  { name: 'Fresh start', fill: '#D8F2C2', light: '#A6DF76', dark: '#45A043' },
  { name: 'Fresh start Dark', fill: '#A6DF76', light: '#45A043', dark: '#1C7844' },
  { name: 'Soft meadow', fill: '#E8F5E9', light: '#77C766', dark: '#276828' },
  { name: 'Soft meadow Dark', fill: '#77C766', light: '#276828', dark: '#164818' },
  { name: 'Fern duo', fill: '#CDEA98', light: '#4AB55A', dark: '#1C7844' },
  { name: 'Fern duo Dark', fill: '#4AB55A', light: '#1C7844', dark: '#0A3A20' },
];

const COLOR_PRESETS_2: { name: string; color: string }[] = [
  { name: 'Kelly', color: '#6BCE58' },
  { name: 'Emerald', color: '#4AB55A' },
  { name: 'Clover', color: '#45A043' },
  { name: 'Forest', color: '#3A8838' },
  { name: 'Pine', color: '#276828' },
  { name: 'Ivy', color: '#1C7844' },
  { name: 'Deep', color: '#1A5E2A' },
  { name: 'Evergreen', color: '#164818' },
];

const SHAPE_PRESET_ALTERNATING: BuilderBoxConfig = {
  width: 750,
  height: 900,
  x: 185,
  y: 170,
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
  typography: { fontSize: 12, fontColor: '#212121', bold: false, italic: false, fontFamily: 'segoe', textAlign: 'left' },
  spreadsheetRows: 8,
  spreadsheetCols: 1,
  spreadsheetData: {},
  spreadsheetCellColors: {
    CORNER: '#D8F2C2', H0: '#D8F2C2', S0: '#D8F2C2', R0C0: '#D8F2C2',
    S2: '#D8F2C2', R2C0: '#D8F2C2',
    S4: '#D8F2C2', R4C0: '#D8F2C2',
    S6: '#D8F2C2', R6C0: '#D8F2C2',
  },
  spreadsheetCellOpacity: 1,
  spreadsheetShowCellLines: true,
  spreadsheetCellLineColor: '#1C7844',
  spreadsheetCellLineWidth: 1,
  spreadsheetShowLetters: false,
  spreadsheetLetterColor: '#1C7844',
  spreadsheetLetterSize: 13,
  spreadsheetShowNumbers: false,
  spreadsheetNumberColor: '#1C7844',
  spreadsheetNumberSize: 13,
  spreadsheetShowCornerTriangle: false,
  spreadsheetShowTopLeftIcon: true,
  spreadsheetIconDetached: false,
  spreadsheetIconDetachedX: 200,
  spreadsheetIconDetachedY: 200,
  spreadsheetIconFill: '#D8F2C2',
  spreadsheetIconStroke: '#1C7844',
  spreadsheetIconStrokeWidth: 3,
  spreadsheetIconScale: 1,
  spreadsheetIconTriangleSize: 1,
  spreadsheetIconOffsetX: 0,
  spreadsheetIconOffsetY: 0,
  textBoxes: [],
  decoBoxes: [],
  freeDrawElements: [],
  graphType: 'line',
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
  graphSecondaryGridLineCount: 5,
  graphBarStrokeColor: '#1C7844',
  graphBarStrokeWidth: 1,
  graphBarFillColor: '#1C7844',
};

const SHAPE_PRESET_SALES_DATA: BuilderBoxConfig = {
  width: 650,
  height: 700,
  x: 230,
  y: 200,
  borderStyle: 'dashed-fill',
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
  typography: { fontSize: 24, fontColor: '#1C7844', bold: false, italic: false, fontFamily: 'segoe', textAlign: 'left' },
  spreadsheetRows: 7,
  spreadsheetCols: 1,
  spreadsheetData: {
    R1C0: 'Sales',
    R2C0: '$160,934',
    R3C0: '$39,160',
    R4C0: '$77,060',
    R5C0: '$117,081',
    R6C0: '=SUM(A2:A5)',
  },
  spreadsheetCellColors: {
    R1C0: '#CDEA98',
    S1: '#CDEA98',
  },
  spreadsheetCellOpacity: 1,
  spreadsheetShowCellLines: true,
  spreadsheetCellLineColor: '#C8E6C9',
  spreadsheetCellLineWidth: 1,
  spreadsheetShowLetters: true,
  spreadsheetLetterColor: '#1C7844',
  spreadsheetLetterSize: 18,
  spreadsheetShowNumbers: true,
  spreadsheetNumberColor: '#1C7844',
  spreadsheetNumberSize: 18,
  spreadsheetShowCornerTriangle: true,
  spreadsheetShowTopLeftIcon: true,
  spreadsheetIconDetached: false,
  spreadsheetIconDetachedX: 200,
  spreadsheetIconDetachedY: 200,
  spreadsheetIconFill: '#FFFFFF',
  spreadsheetIconStroke: '#1C7844',
  spreadsheetIconStrokeWidth: 3,
  spreadsheetIconScale: 1,
  spreadsheetIconTriangleSize: 1,
  spreadsheetIconOffsetX: 0,
  spreadsheetIconOffsetY: 0,
  textBoxes: [],
  decoBoxes: [],
  freeDrawElements: [],
  graphType: 'line',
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
  graphSecondaryGridLineCount: 5,
  graphBarStrokeColor: '#1C7844',
  graphBarStrokeWidth: 1,
  graphBarFillColor: '#1C7844',
};

const SHAPE_PRESET_BASE: BuilderBoxConfig = {
  ...SHAPE_PRESET_ALTERNATING,
  spreadsheetData: {},
  spreadsheetCellColors: {},
  textBoxes: [],
  decoBoxes: [],
  freeDrawElements: [],
};

const SHAPE_PRESET_HEADER_TABLE: BuilderBoxConfig = {
  ...SHAPE_PRESET_BASE,
  width: 750,
  height: 220,
  x: 188,
  y: 453,
  spreadsheetRows: 3,
  spreadsheetCols: 1,
  spreadsheetCellColors: {
    H0: '#0A3A20',
    R1C0: '#CDEA98', S1: '#CDEA98',
    R2C0: '#CDEA98', S2: '#CDEA98',
  },
  spreadsheetShowCellLines: true,
  spreadsheetCellLineColor: '#C8E6C9',
  spreadsheetShowLetters: true,
  spreadsheetLetterColor: '#FFFFFF',
  spreadsheetShowNumbers: true,
  spreadsheetNumberColor: '#1C7844',
  spreadsheetShowCornerTriangle: true,
  spreadsheetShowTopLeftIcon: true,
  spreadsheetIconFill: '#D8F2C2',
};

const SHAPE_PRESET_BANNER_WIDE: BuilderBoxConfig = {
  ...SHAPE_PRESET_BASE,
  width: 900,
  height: 280,
  x: 170,
  y: 420,
  spreadsheetRows: 2,
  spreadsheetCols: 1,
  spreadsheetCellColors: {
    CORNER: '#CDEA98', H0: '#CDEA98', S0: '#CDEA98', R0C0: '#CDEA98',
  },
  spreadsheetShowCellLines: true,
  spreadsheetCellLineColor: '#1C7844',
  spreadsheetShowLetters: false,
  spreadsheetShowNumbers: false,
  spreadsheetShowCornerTriangle: false,
  spreadsheetShowTopLeftIcon: true,
  spreadsheetIconFill: '#D8F2C2',
};

const SHAPE_PRESET_BANNER_SQUARE: BuilderBoxConfig = {
  ...SHAPE_PRESET_BASE,
  width: 800,
  height: 800,
  x: 160,
  y: 200,
  spreadsheetRows: 7,
  spreadsheetCols: 1,
  spreadsheetCellColors: {
    CORNER: '#CDEA98', H0: '#CDEA98', S0: '#CDEA98', R0C0: '#CDEA98',
  },
  spreadsheetShowCellLines: true,
  spreadsheetCellLineColor: '#C8E6C9',
  spreadsheetShowLetters: false,
  spreadsheetShowNumbers: false,
  spreadsheetShowCornerTriangle: false,
  spreadsheetShowTopLeftIcon: true,
  spreadsheetIconFill: '#D8F2C2',
};

const SHAPE_PRESET_BAR_CHART: BuilderBoxConfig = {
  width: 850,
  height: 720,
  x: 138,
  y: 170,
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
  mode: 'graph',
  typography: { fontSize: 12, fontColor: '#212121', bold: false, italic: false, fontFamily: 'segoe', textAlign: 'left' },
  spreadsheetRows: 1,
  spreadsheetCols: 1,
  spreadsheetData: {},
  spreadsheetCellColors: {},
  spreadsheetCellOpacity: 1,
  spreadsheetShowCellLines: false,
  spreadsheetCellLineColor: '#C8E6C9',
  spreadsheetCellLineWidth: 1,
  spreadsheetShowLetters: false,
  spreadsheetLetterColor: '#1C7844',
  spreadsheetLetterSize: 13,
  spreadsheetShowNumbers: false,
  spreadsheetNumberColor: '#1C7844',
  spreadsheetNumberSize: 13,
  spreadsheetShowCornerTriangle: false,
  spreadsheetShowTopLeftIcon: true,
  spreadsheetIconDetached: false,
  spreadsheetIconDetachedX: 200,
  spreadsheetIconDetachedY: 200,
  spreadsheetIconFill: '#D8F2C2',
  spreadsheetIconStroke: '#1C7844',
  spreadsheetIconStrokeWidth: 3,
  spreadsheetIconScale: 1,
  spreadsheetIconTriangleSize: 1,
  spreadsheetIconOffsetX: 0,
  spreadsheetIconOffsetY: 0,
  textBoxes: [],
  decoBoxes: [
    {
      id: 'db-bar-banner',
      x: 138,
      y: 170,
      width: 850,
      height: 55,
      fillColor: '#1C7844',
      borderStyle: 'none',
      borderColor: '#1C7844',
      borderStroke: 0,
    },
  ],
  freeDrawElements: [],
  graphType: 'bar',
  graphTitle: 'Category 1',
  graphCategories: ['12', '1', '2', '3', '4', '5', '6'],
  graphValues: [40000, 10000, 47000, 37000, 15000, 47000, 25000],
  graphSeries: [
    { label: 'Category 1', data: [40000, 10000, 47000, 37000, 15000, 47000, 25000], color: '#1C7844', marker: 'circle', filled: true, visible: true },
    { label: 'Category 2', data: [0, 28000, 59000, 45000, 48000, 55000, 62000], color: '#81C784', marker: 'square', filled: true, visible: true },
    { label: 'Category 3', data: [8000, 32000, 35000, 48000, 30000, 65000, 75000], color: '#B3E5FC', marker: 'triangle', filled: true, visible: true },
  ],
  graphMarkerSize: 8,
  graphLineStroke: 3.5,
  graphBgColor: '#FFFFFF',
  graphGridLineColor: '#C8E6C9',
  graphGridLineStroke: 1,
  graphGridLineCount: 5,
  graphBaseLineColor: '#1C7844',
  graphBaseLineStroke: 1.5,
  graphBottomLineColor: '#1C7844',
  graphBottomLineStroke: 1.5,
  graphCategorySize: 12,
  graphValueSize: 12,
  graphValueColor: '#1C7844',
  graphValueBold: false,
  graphValueItalic: false,
  graphShowTitle: true,
  graphShowLegend: true,
  graphShowGridLines: true,
  graphShowSecondaryGridLines: false,
  graphShowCategories: true,
  graphShowYLabels: true,
  graphSecondaryGridLineCount: 5,
  graphBarStrokeColor: '#1C7844',
  graphBarStrokeWidth: 1,
  graphBarFillColor: '#1C7844',
};

const BUILT_IN_SHAPE_PRESETS: { name: string; config: BuilderBoxConfig }[] = [
  { name: 'Alternating Rows', config: SHAPE_PRESET_ALTERNATING },
  { name: 'Sales Data', config: SHAPE_PRESET_SALES_DATA },
  { name: 'Header Table', config: SHAPE_PRESET_HEADER_TABLE },
  { name: 'Banner Wide', config: SHAPE_PRESET_BANNER_WIDE },
  { name: 'Banner Square', config: SHAPE_PRESET_BANNER_SQUARE },
  { name: 'Bar Chart', config: SHAPE_PRESET_BAR_CHART },
];

const TYPEFACE_OPTIONS = [
  { value: 'segoe', label: 'Segoe UI' },
  { value: 'arial', label: 'Arial' },
  { value: 'georgia', label: 'Georgia' },
  { value: 'cascadia', label: 'Cascadia Code' },
  { value: 'times', label: 'Times New Roman' },
];

/* ── Color palette popup (swatches + gradient + wheel + saved) ── */

const ColorPalettePopup: FC<{ currentColor: string; onColorSelect: (color: string) => void; keyPrefix: string; onClose: () => void }> = ({
  currentColor, onColorSelect, keyPrefix, onClose,
}) => {
  const { savedColors, addColor, removeColor } = useSwatchStore();
  const isSourceColor = COLOR_SWATCHES.includes(currentColor.toUpperCase()) || COLOR_SWATCHES.includes(currentColor);
  const isSaved = savedColors.includes(currentColor.toUpperCase());
  const canSave = !isSourceColor && !isSaved && /^#[0-9A-Fa-f]{6}$/.test(currentColor);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div ref={popupRef} className={styles.colorPopup}>
      <div className={styles.swatchGrid}>
        {COLOR_SWATCHES.map((c) => (
          <ColorSwatch
            key={`${keyPrefix}-${c}`}
            color={c}
            selected={currentColor === c}
            onClick={onColorSelect}
            size={20}
          />
        ))}
        <ColorPickerButton currentColor={currentColor} onColorSelect={onColorSelect} size={20} />
      </div>
      <GradientPicker onColorSelect={onColorSelect} />
      <div className={styles.swatchGrid}>
        {RED_SWATCHES.map((c) => (
          <ColorSwatch
            key={`${keyPrefix}-r-${c}`}
            color={c}
            selected={currentColor.toUpperCase() === c}
            onClick={onColorSelect}
            size={20}
          />
        ))}
      </div>
      <GradientPicker onColorSelect={onColorSelect} variant="red" />
      {savedColors.length > 0 && (
        <div className={`${styles.swatchGrid} ${styles.savedSwatchSection}`}>
          {savedColors.map((c) => (
            <div key={`${keyPrefix}-sv-${c}`} className={styles.savedSwatchWrap}>
              <ColorSwatch
                color={c}
                selected={currentColor.toUpperCase() === c}
                onClick={onColorSelect}
                size={20}
              />
              <button
                className={styles.removeSwatch}
                onClick={(e) => { e.stopPropagation(); removeColor(c); }}
                title="Remove saved color"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        className={styles.saveSwatchBtn}
        onClick={() => addColor(currentColor)}
        disabled={!canSave}
        title={canSave ? `Save ${currentColor}` : 'Select a custom color to save'}
      >
        <span className={styles.saveSwatchPreview} style={{ backgroundColor: currentColor }} />
        + Save Color
      </button>
    </div>
  );
};

const ColorPalette: FC<{ currentColor: string; onColorSelect: (color: string) => void; keyPrefix: string }> = ({
  currentColor, onColorSelect, keyPrefix,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.colorPaletteWrap}>
      <button
        className={styles.colorPaletteBtn}
        onClick={() => setOpen(!open)}
        title={currentColor}
      >
        <span className={styles.colorPalettePreview} style={{ backgroundColor: currentColor }} />
        <span className={styles.colorPaletteLabel}>{currentColor}</span>
        <span className={`${styles.colorPaletteChevron} ${open ? styles.colorPaletteChevronOpen : ''}`}>&#9662;</span>
      </button>
      {open && (
        <ColorPalettePopup
          currentColor={currentColor}
          onColorSelect={(c) => { onColorSelect(c); }}
          keyPrefix={keyPrefix}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

/* ── Collapsible section ─────────────────────────── */

const CollapsibleSection: FC<{ title: string; defaultOpen?: boolean; children: ReactNode }> = ({
  title,
  defaultOpen = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={styles.collapsible}>
      <button className={styles.collapsibleHeader} onClick={() => setOpen(!open)}>
        <span className={styles.collapsibleTitle}>{title}</span>
        <span className={`${styles.collapsibleChevron} ${open ? styles.collapsibleOpen : ''}`}>&#9662;</span>
      </button>
      {open && <div className={styles.collapsibleBody}>{children}</div>}
    </div>
  );
};

/* ── Preset sub-component ──────────────────────────── */

const PresetSection: FC = () => {
  const store = useBuilderStore();
  const [presetName, setPresetName] = useState('');
  const [tab, setTab] = useState<'color' | 'shape'>('color');

  const handleSave = () => {
    const name = presetName.trim();
    if (!name) return;
    store.savePreset(name);
    setPresetName('');
  };

  return (
    <>
      <div className={styles.presetTabs}>
        <button
          className={`${styles.presetTab} ${tab === 'color' ? styles.presetTabActive : ''}`}
          onClick={() => setTab('color')}
        >
          Color
        </button>
        <button
          className={`${styles.presetTab} ${tab === 'shape' ? styles.presetTabActive : ''}`}
          onClick={() => setTab('shape')}
        >
          Shape
        </button>
      </div>

      {tab === 'color' && (
        <>
          <div className={styles.colorPresetGrid}>
            {COLOR_PRESETS_3.map((cp) => (
              <button
                key={cp.name}
                className={styles.colorPresetBtn}
                onClick={() => store.applyColorPreset(cp.fill, cp.light, cp.dark)}
                title={cp.name}
              >
                <span className={styles.colorPresetSwatch} style={{ backgroundColor: cp.fill }} />
                <span className={styles.colorPresetSwatch} style={{ backgroundColor: cp.light }} />
                <span className={styles.colorPresetSwatch} style={{ backgroundColor: cp.dark }} />
              </button>
            ))}
          </div>
          <div className={styles.colorPresetGrid2}>
            {COLOR_PRESETS_2.map((cp) => (
              <button
                key={cp.name}
                className={styles.colorPresetBtn}
                onClick={() => store.applyColorPreset('#FFFFFF', cp.color, cp.color)}
                title={cp.name}
              >
                <span className={styles.colorPresetSwatch} style={{ backgroundColor: '#FFFFFF' }} />
                <span className={styles.colorPresetSwatch} style={{ backgroundColor: cp.color }} />
              </button>
            ))}
          </div>
        </>
      )}

      {tab === 'shape' && (
        <>
          <ul className={styles.presetList}>
            {BUILT_IN_SHAPE_PRESETS.map((p) => (
              <li key={p.name} className={styles.presetItem}>
                <span className={styles.presetName}>{p.name}</span>
                <div className={styles.presetActions}>
                  <button
                    className={styles.presetActionBtn}
                    onClick={() => store.loadConfig(p.config)}
                  >
                    Load
                  </button>
                </div>
              </li>
            ))}
            {store.presets.map((p) => (
              <li key={p.name} className={styles.presetItem}>
                <span className={styles.presetName}>{p.name}</span>
                <div className={styles.presetActions}>
                  <button
                    className={styles.presetActionBtn}
                    onClick={() => store.loadPreset(p.name)}
                  >
                    Load
                  </button>
                  <button
                    className={`${styles.presetActionBtn} ${styles.presetDeleteBtn}`}
                    onClick={() => store.deletePreset(p.name)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className={styles.presetSave}>
            <input
              className={styles.textInput}
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Preset name..."
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button
              className={styles.presetSaveBtn}
              onClick={handleSave}
              disabled={!presetName.trim()}
            >
              Save
            </button>
          </div>
        </>
      )}

      <button className={styles.resetBtn} onClick={() => store.reset()}>
        Reset Builder
      </button>
    </>
  );
};

/* ── Main panel ────────────────────────────────────── */

export const BuilderPanel: FC = () => {
  const store = useBuilderStore();
  const { snapToGrid, toggleSnapToGrid, showGrid, toggleGrid, showGuides, toggleGuides, setCanvasSize } = useUiStore();
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const { config, paintColor, typingMode, textBoxMode, interactiveChartMode, decoBoxMode, selectedDecoBox, decoBoxDefaults } = store;
  const hasElement = config.mode !== 'none';
  const activeDecoBox = selectedDecoBox ? config.decoBoxes.find((db) => db.id === selectedDecoBox) : null;

  const handleCategoriesChange = useCallback(
    (raw: string) => {
      const cats = raw.split(',').map((s) => s.trim()).filter(Boolean);
      const oldVals = config.graphValues;
      let vals: number[];
      if (cats.length <= oldVals.length) {
        vals = oldVals.slice(0, cats.length);
      } else {
        vals = [...oldVals];
        for (let i = oldVals.length; i < cats.length; i++) {
          vals.push(Math.floor(Math.random() * 41) + 10);
        }
      }
      store.setGraphData(cats, vals);
    },
    [store, config.graphValues],
  );

  const handleValuesChange = useCallback(
    (raw: string) => {
      const vals = raw.split(',').map((s) => parseFloat(s.trim()) || 0);
      store.setGraphData(config.graphCategories, vals);
    },
    [store, config.graphCategories],
  );

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Builder</h3>

      {!store.boxDrawn && (
        <p className={styles.hint}>Click and drag on canvas to draw.</p>
      )}

      {/* Canvas toggles */}
      <div className={styles.section}>
        <ToggleSwitch
          checked={snapToGrid}
          onChange={toggleSnapToGrid}
          label="Snap to Grid"
        />
        <div style={{ marginTop: 6 }}>
          <ToggleSwitch
            checked={showGrid}
            onChange={toggleGrid}
            label="Grid Visibility"
          />
        </div>
        <div style={{ marginTop: 6 }}>
          <ToggleSwitch
            checked={showGuides}
            onChange={toggleGuides}
            label="Guides"
          />
        </div>
      </div>

      {/* Aspect ratio presets */}
      <div className={styles.section}>
        <Dropdown
          label="Aspect Ratio"
          value={aspectRatio}
          options={ASPECT_RATIO_PRESETS.map((p) => ({ value: p.value, label: p.label }))}
          variant="dark"
          onChange={(v) => {
            setAspectRatio(v);
            const preset = ASPECT_RATIO_PRESETS.find((p) => p.value === v);
            if (preset) setCanvasSize(preset.width, preset.height);
          }}
        />
      </div>

      {/* Element type selector */}
      <div className={styles.section}>
        <Dropdown
          value={config.mode}
          options={ELEMENT_TYPE_OPTIONS}
          onChange={(v) => store.setMode(v as BuilderMode)}
          variant="dark"
        />
      </div>

      {/* ═══ BORDER ═══ */}
      <CollapsibleSection title="Border">
            {/* Box Dimensions */}
            <div className={styles.sliders}>
              <RangeSlider
                label="Width"
                value={config.width}
                min={100}
                max={1200}
                step={10}
                unit="px"
                onChange={(v) => store.setDimensions(v, config.height)}
              />
              <RangeSlider
                label="Height"
                value={config.height}
                min={80}
                max={900}
                step={10}
                unit="px"
                onChange={(v) => store.setDimensions(config.width, v)}
              />
            </div>

            {/* Border Style */}
            <Dropdown
              label="Style"
              value={config.borderStyle}
              options={BORDER_OPTIONS}
              onChange={(v) => store.setBorderStyle(v as BorderStyle)}
              variant="dark"
            />

            {/* Border Color */}
            <div className={styles.subsection}>
              <span className={styles.subLabel}>Color</span>
              <ColorPalette currentColor={config.borderColor} onColorSelect={store.setBorderColor} keyPrefix="bc" />
            </div>

            {/* Stroke */}
            <RangeSlider
              label="Stroke"
              value={config.borderStroke}
              min={0.1}
              max={10}
              step={0.1}
              unit="px"
              onChange={store.setBorderStroke}
            />

            {/* Fill */}
            <div className={styles.subsection}>
              <span className={styles.subLabel}>Fill</span>
              <ColorPalette currentColor={config.fillColor} onColorSelect={store.setFillColor} keyPrefix="fc" />
            </div>

            {/* Grip toggle button — gates all grip options */}
            <button
              type="button"
              className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
              onClick={() => store.toggleResizeGrip()}
              aria-pressed={config.showResizeGrip}
              title={config.showResizeGrip ? 'Hide grip' : 'Show grip'}
              style={{ width: '100%', height: 32, marginBottom: 8, justifyContent: 'flex-start', fontWeight: 400, padding: '0 12px' }}
            >
              {config.showResizeGrip ? 'Grip: On' : 'Grip: Off'}
            </button>

            {config.showResizeGrip && (
              <>
                <div className={styles.subsection}>
                  <span className={styles.subLabel}>Grip Color</span>
                  <ColorPalette currentColor={config.resizeGripColor} onColorSelect={store.setResizeGripColor} keyPrefix="rg" />
                </div>
                <RangeSlider
                  label="Grip Size"
                  value={config.resizeGripSize}
                  min={6}
                  max={40}
                  step={1}
                  unit="px"
                  onChange={store.setResizeGripSize}
                />
                <RangeSlider
                  label="Grip X"
                  value={config.resizeGripOffsetX}
                  min={-25}
                  max={25}
                  step={1}
                  unit="px"
                  onChange={store.setResizeGripOffsetX}
                />
                <RangeSlider
                  label="Grip Y"
                  value={config.resizeGripOffsetY}
                  min={-25}
                  max={25}
                  step={1}
                  unit="px"
                  onChange={store.setResizeGripOffsetY}
                />
              </>
            )}

            {/* Corners toggle button — gates all corner-circle options */}
            <button
              type="button"
              className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
              onClick={() => store.toggleCornerCircles()}
              aria-pressed={config.showCornerCircles}
              title={config.showCornerCircles ? 'Hide corner circles' : 'Show corner circles'}
              style={{ width: '100%', height: 32, marginTop: 8, marginBottom: 8, justifyContent: 'flex-start', fontWeight: 400, padding: '0 12px' }}
            >
              {config.showCornerCircles ? 'Corners: On' : 'Corners: Off'}
            </button>

            {config.showCornerCircles && (() => {
              const allCirclesOn =
                config.cornerCircleTopLeft &&
                config.cornerCircleTopRight &&
                config.cornerCircleBottomLeft &&
                config.cornerCircleBottomRight &&
                config.cornerCircleTopMid &&
                config.cornerCircleRightMid &&
                config.cornerCircleBottomMid &&
                config.cornerCircleLeftMid;
              return (
              <>
                {/* All On/Off toggle for every corner & midpoint circle */}
                <div className={styles.textControls}>
                  <button
                    type="button"
                    className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
                    onClick={() => store.setAllCornerCircles(!allCirclesOn)}
                    aria-pressed={allCirclesOn}
                    title={allCirclesOn ? 'Turn all circles off' : 'Turn all circles on'}
                    style={{ width: 'auto', padding: '0 10px' }}
                  >
                    {allCirclesOn ? 'All: On' : 'All: Off'}
                  </button>
                </div>

                {/* Per-corner toggles */}
                <ToggleSwitch
                  checked={config.cornerCircleTopLeft}
                  onChange={() => store.toggleCornerCircle('topLeft')}
                  label="Top Left"
                />
                <ToggleSwitch
                  checked={config.cornerCircleTopRight}
                  onChange={() => store.toggleCornerCircle('topRight')}
                  label="Top Right"
                />
                <ToggleSwitch
                  checked={config.cornerCircleBottomLeft}
                  onChange={() => store.toggleCornerCircle('bottomLeft')}
                  label="Bottom Left"
                />
                <ToggleSwitch
                  checked={config.cornerCircleBottomRight}
                  onChange={() => store.toggleCornerCircle('bottomRight')}
                  label="Bottom Right"
                />

                {/* Edge midpoint toggles */}
                <ToggleSwitch
                  checked={config.cornerCircleTopMid}
                  onChange={() => store.toggleCornerCircle('topMid')}
                  label="Top Mid"
                />
                <ToggleSwitch
                  checked={config.cornerCircleRightMid}
                  onChange={() => store.toggleCornerCircle('rightMid')}
                  label="Right Mid"
                />
                <ToggleSwitch
                  checked={config.cornerCircleBottomMid}
                  onChange={() => store.toggleCornerCircle('bottomMid')}
                  label="Bottom Mid"
                />
                <ToggleSwitch
                  checked={config.cornerCircleLeftMid}
                  onChange={() => store.toggleCornerCircle('leftMid')}
                  label="Left Mid"
                />

                {/* Outline mode button */}
                <button
                  type="button"
                  className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
                  onClick={() => store.toggleCornerCircleOutline()}
                  aria-pressed={config.cornerCircleOutline}
                  title={config.cornerCircleOutline ? 'Use filled circles' : 'Use outlined circles'}
                  style={{ width: '100%', height: 32, marginTop: 8, marginBottom: 8, justifyContent: 'flex-start', fontWeight: 400, padding: '0 12px' }}
                >
                  {config.cornerCircleOutline ? 'Outline: On' : 'Outline: Off'}
                </button>

                {/* Color */}
                <div className={styles.subsection}>
                  <span className={styles.subLabel}>Circle Color</span>
                  <ColorPalette
                    currentColor={config.cornerCircleColor}
                    onColorSelect={store.setCornerCircleColor}
                    keyPrefix="cc"
                  />
                </div>

                {/* Size slider */}
                <RangeSlider
                  label="Circle Size"
                  value={config.cornerCircleSize}
                  min={4}
                  max={40}
                  step={1}
                  unit="px"
                  onChange={store.setCornerCircleSize}
                />

                {/* Outline-only options */}
                {config.cornerCircleOutline && (
                  <RangeSlider
                    label="Stroke Size"
                    value={config.cornerCircleStrokeWidth}
                    min={0.5}
                    max={10}
                    step={0.5}
                    unit="px"
                    onChange={store.setCornerCircleStrokeWidth}
                  />
                )}
              </>
              );
            })()}

            {/* Handle Arrow toggle — anchored to a circle, draggable, snaps to nearest visible circle */}
            <button
              type="button"
              className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
              onClick={() => store.toggleHandleArrow()}
              aria-pressed={config.showHandleArrow}
              title={config.showHandleArrow ? 'Hide handle arrow' : 'Show handle arrow — drag it to snap to a different circle'}
              style={{ width: '100%', height: 32, marginTop: 8, marginBottom: 8, justifyContent: 'flex-start', fontWeight: 400, padding: '0 12px' }}
            >
              {config.showHandleArrow ? 'Handle Arrow: On' : 'Handle Arrow: Off'}
            </button>

            {config.showHandleArrow && (
              <>
                <div className={styles.subsection}>
                  <span className={styles.subLabel}>Arrow Color</span>
                  <ColorPalette
                    currentColor={config.handleArrowColor}
                    onColorSelect={store.setHandleArrowColor}
                    keyPrefix="ha"
                  />
                </div>
                <RangeSlider
                  label="Arrow Length"
                  value={config.handleArrowSize}
                  min={10}
                  max={200}
                  step={1}
                  unit="px"
                  onChange={store.setHandleArrowSize}
                />
                <RangeSlider
                  label="Arrow Stroke"
                  value={config.handleArrowStrokeWidth}
                  min={0.5}
                  max={10}
                  step={0.5}
                  unit="px"
                  onChange={store.setHandleArrowStrokeWidth}
                />
              </>
            )}

            {/* Dropdown Icon toggle button — gates all dropdown-icon options */}
            <button
              type="button"
              className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
              onClick={() => store.toggleSpreadsheetTopLeftIcon()}
              aria-pressed={config.spreadsheetShowTopLeftIcon}
              title={config.spreadsheetShowTopLeftIcon ? 'Hide dropdown icon' : 'Show dropdown icon'}
              style={{ width: '100%', height: 32, marginTop: 8, marginBottom: 8, justifyContent: 'flex-start', fontWeight: 400, padding: '0 12px' }}
            >
              {config.spreadsheetShowTopLeftIcon ? 'Dropdown Icon: On' : 'Dropdown Icon: Off'}
            </button>

            {config.spreadsheetShowTopLeftIcon && (
              <>
                <div className={styles.subsection}>
                  <span className={styles.subLabel}>Icon Fill</span>
                  <ColorPalette currentColor={config.spreadsheetIconFill} onColorSelect={store.setSpreadsheetIconFill} keyPrefix="if" />
                </div>
                <div className={styles.subsection}>
                  <span className={styles.subLabel}>Icon Stroke</span>
                  <ColorPalette currentColor={config.spreadsheetIconStroke} onColorSelect={store.setSpreadsheetIconStroke} keyPrefix="is" />
                </div>
                <RangeSlider
                  label="Stroke Weight"
                  value={config.spreadsheetIconStrokeWidth}
                  min={0.5}
                  max={6}
                  step={0.5}
                  unit="px"
                  onChange={store.setSpreadsheetIconStrokeWidth}
                />
                <RangeSlider
                  label="Dropdown Scale"
                  value={config.spreadsheetIconScale}
                  min={0.5}
                  max={2}
                  step={0.1}
                  unit="x"
                  onChange={store.setSpreadsheetIconScale}
                />
                {!config.spreadsheetIconDetached && (
                  <>
                    <RangeSlider
                      label="Icon X"
                      value={config.spreadsheetIconOffsetX}
                      min={-25}
                      max={25}
                      step={1}
                      unit="px"
                      onChange={store.setSpreadsheetIconOffsetX}
                    />
                    <RangeSlider
                      label="Icon Y"
                      value={config.spreadsheetIconOffsetY}
                      min={-25}
                      max={25}
                      step={1}
                      unit="px"
                      onChange={store.setSpreadsheetIconOffsetY}
                    />
                  </>
                )}

                {/* Detach button — when active, the icon becomes free-floating and draggable on the canvas */}
                <button
                  type="button"
                  className={`${styles.styleBtn} ${styles.drawBoxBtn}`}
                  onClick={() => store.toggleSpreadsheetIconDetached()}
                  aria-pressed={config.spreadsheetIconDetached}
                  title={config.spreadsheetIconDetached ? 'Re-attach icon to box' : 'Detach icon — drag freely on the canvas'}
                  style={{ width: '100%', height: 32, marginTop: 8, marginBottom: 8, justifyContent: 'flex-start', fontWeight: 400, padding: '0 12px' }}
                >
                  {config.spreadsheetIconDetached ? 'Detach: On' : 'Detach: Off'}
                </button>

                {config.spreadsheetIconDetached && (
                  <>
                    <RangeSlider
                      label="Detached X"
                      value={config.spreadsheetIconDetachedX}
                      min={0}
                      max={2000}
                      step={1}
                      unit="px"
                      onChange={(v) => store.setSpreadsheetIconDetachedPosition(v, config.spreadsheetIconDetachedY)}
                    />
                    <RangeSlider
                      label="Detached Y"
                      value={config.spreadsheetIconDetachedY}
                      min={0}
                      max={2000}
                      step={1}
                      unit="px"
                      onChange={(v) => store.setSpreadsheetIconDetachedPosition(config.spreadsheetIconDetachedX, v)}
                    />
                  </>
                )}
              </>
            )}

      </CollapsibleSection>

          {/* ═══ ELEMENTS ═══ */}
          <CollapsibleSection title="Elements">
            {/* Draw Box */}
            <div className={styles.textControls}>
              <button
                className={`${styles.styleBtn} ${styles.drawBoxBtn} ${decoBoxMode ? styles.active : ''}`}
                onClick={() => store.setDecoBoxMode(!decoBoxMode)}
                title="Draw Box — draw a decorative dashed box on the canvas"
                style={{ width: 'auto', padding: '0 10px' }}
              >
                Draw Box
              </button>
            </div>
            {decoBoxMode && (
              <span className={styles.typeHint}>Draw a box on the canvas</span>
            )}

            {/* Draw Box style — updates defaults + all existing deco boxes */}
            <Dropdown
              label="Draw Box Border Type"
              value={activeDecoBox ? activeDecoBox.borderStyle : decoBoxDefaults.borderStyle}
              options={BORDER_OPTIONS}
              onChange={(v) => store.updateAllDecoBoxStyles({ borderStyle: v as BorderStyle })}
              variant="dark"
            />
            <div className={styles.subsection}>
              <span className={styles.subLabel}>Draw Box Border Color</span>
              <ColorPalette
                currentColor={activeDecoBox ? activeDecoBox.borderColor : decoBoxDefaults.borderColor}
                onColorSelect={(c) => store.updateAllDecoBoxStyles({ borderColor: c })}
                keyPrefix="dbd-bc"
              />
            </div>
            <RangeSlider
              label="Draw Box Stroke"
              value={activeDecoBox ? activeDecoBox.borderStroke : decoBoxDefaults.borderStroke}
              min={0.1}
              max={10}
              step={0.1}
              unit="px"
              onChange={(v) => store.updateAllDecoBoxStyles({ borderStroke: v })}
            />
            <div className={styles.subsection}>
              <span className={styles.subLabel}>Draw Box Fill</span>
              <ColorPalette
                currentColor={activeDecoBox ? activeDecoBox.fillColor : decoBoxDefaults.fillColor}
                onColorSelect={(c) => store.updateAllDecoBoxStyles({ fillColor: c })}
                keyPrefix="dbd-fc"
              />
            </div>

            {config.mode === 'spreadsheet' && (
              <>
                <ToggleSwitch
                  checked={config.spreadsheetShowCellLines}
                  onChange={() => store.toggleSpreadsheetCellLines()}
                  label="Cell Lines"
                />
                {config.spreadsheetShowCellLines && (
                  <>
                    <div className={styles.subsection}>
                      <span className={styles.subLabel}>Line Color</span>
                      <ColorPalette currentColor={config.spreadsheetCellLineColor} onColorSelect={store.setSpreadsheetCellLineColor} keyPrefix="lc" />
                    </div>
                    <RangeSlider
                      label="Line Weight"
                      value={config.spreadsheetCellLineWidth}
                      min={0.5}
                      max={4}
                      step={0.5}
                      unit="px"
                      onChange={store.setSpreadsheetCellLineWidth}
                    />
                  </>
                )}

                <RangeSlider
                  label="Rows"
                  value={config.spreadsheetRows}
                  min={1}
                  max={200}
                  step={1}
                  onChange={(v) => store.setSpreadsheetSize(v, config.spreadsheetCols)}
                />
                <RangeSlider
                  label="Cols"
                  value={config.spreadsheetCols}
                  min={1}
                  max={200}
                  step={1}
                  onChange={(v) => store.setSpreadsheetSize(config.spreadsheetRows, v)}
                />
                <ToggleSwitch
                  checked={config.spreadsheetShowLetters}
                  onChange={() => store.toggleSpreadsheetLetters()}
                  label="Letters"
                  disabled={!config.spreadsheetShowCellLines}
                />
                {config.spreadsheetShowLetters && (
                  <>
                    <div className={styles.subsection}>
                      <span className={styles.subLabel}>Letter Color</span>
                      <ColorPalette currentColor={config.spreadsheetLetterColor} onColorSelect={store.setSpreadsheetLetterColor} keyPrefix="ltc" />
                    </div>
                    <RangeSlider
                      label="Letter Size"
                      value={config.spreadsheetLetterSize}
                      min={6}
                      max={36}
                      step={1}
                      unit="px"
                      onChange={store.setSpreadsheetLetterSize}
                    />
                  </>
                )}
                <ToggleSwitch
                  checked={config.spreadsheetShowNumbers}
                  onChange={() => store.toggleSpreadsheetNumbers()}
                  label="Numbers"
                  disabled={!config.spreadsheetShowCellLines}
                />
                {config.spreadsheetShowNumbers && (
                  <>
                    <div className={styles.subsection}>
                      <span className={styles.subLabel}>Number Color</span>
                      <ColorPalette currentColor={config.spreadsheetNumberColor} onColorSelect={store.setSpreadsheetNumberColor} keyPrefix="rnc" />
                    </div>
                    <RangeSlider
                      label="Number Size"
                      value={config.spreadsheetNumberSize}
                      min={6}
                      max={36}
                      step={1}
                      unit="px"
                      onChange={store.setSpreadsheetNumberSize}
                    />
                  </>
                )}
                <ToggleSwitch
                  checked={config.spreadsheetShowCornerTriangle}
                  onChange={() => store.toggleSpreadsheetCornerTriangle()}
                  label="Corner Triangle"
                  disabled={!config.spreadsheetShowCellLines}
                />

                <div className={styles.subsection}>
                  <span className={styles.subLabel}>Cell Color</span>
                  <ColorPalette currentColor={paintColor ?? '#FFFFFF'} onColorSelect={(c) => store.setPaintColor(c)} keyPrefix="cc" />
                  {paintColor !== null && (
                    <span className={styles.paintHint}>Click cells below or on canvas to paint them</span>
                  )}
                  <RangeSlider
                    label="Opacity"
                    value={Math.round(config.spreadsheetCellOpacity * 100)}
                    min={5}
                    max={100}
                    step={5}
                    unit="%"
                    onChange={(v) => store.setSpreadsheetCellOpacity(v / 100)}
                  />
                  <div className={styles.eraseBtnRow}>
                    <button
                      className={`${styles.eraseCellBtn} ${paintColor === null ? styles.eraseCellActive : ''}`}
                      onClick={() => store.setPaintColor(null)}
                    >
                      Erase Cell
                    </button>
                    <button
                      className={styles.eraseAllBtn}
                      onClick={() => store.clearAllSpreadsheetCellColors()}
                    >
                      Erase All
                    </button>
                  </div>
                </div>
              </>
            )}

            {config.mode === 'graph' && (
              <>
                <span className={styles.chartTypeLabel}>Type</span>
                <div className={styles.chartTypeGrid}>
                  {CHART_TYPES.map((ct) => (
                    <button
                      key={ct.value}
                      className={`${styles.chartTypeBtn} ${config.graphType === ct.value ? styles.chartTypeActive : ''}`}
                      onClick={() => store.setGraphType(ct.value)}
                    >
                      <div className={styles.chartTypeIcon}>{ct.icon}</div>
                      <span className={styles.chartTypeName}>{ct.label}</span>
                    </button>
                  ))}
                </div>

                {/* Free Draw controls */}
                {config.graphType === 'freedraw' && (
                  <>
                    <span className={styles.chartTypeLabel}>Tool</span>
                    <div className={styles.chartTypeGrid}>
                      {FREE_DRAW_TOOLS.map((t) => (
                        <button
                          key={t.value}
                          className={`${styles.chartTypeBtn} ${store.freeDrawTool === t.value ? styles.chartTypeActive : ''}`}
                          onClick={() => store.setFreeDrawTool(t.value)}
                        >
                          <div className={styles.chartTypeIcon}>{t.icon}</div>
                          <span className={styles.chartTypeName}>{t.label}</span>
                        </button>
                      ))}
                    </div>
                    {/* Selected element controls */}
                    {store.freeDrawTool === 'select' && store.selectedFreeDrawElement && (() => {
                      const selEl = config.freeDrawElements.find((el) => el.id === store.selectedFreeDrawElement);
                      if (!selEl) return null;
                      return (
                        <>
                          <div className={styles.subsection}>
                            <span className={styles.subLabel}>Stroke Color</span>
                            <ColorPalette
                              currentColor={selEl.color}
                              onColorSelect={(c) => store.updateFreeDrawElement(selEl.id, { color: c })}
                              keyPrefix="fde-color"
                            />
                          </div>
                          <RangeSlider
                            label="Stroke Width"
                            value={selEl.strokeWidth}
                            min={1}
                            max={12}
                            step={1}
                            unit="px"
                            onChange={(v) => store.updateFreeDrawElement(selEl.id, { strokeWidth: v })}
                          />
                          {(selEl.type === 'rect' || selEl.type === 'circle' || selEl.type === 'triangle') && (
                            <>
                              <ToggleSwitch
                                checked={selEl.filled}
                                onChange={() => store.updateFreeDrawElement(selEl.id, { filled: !selEl.filled })}
                                label="Filled"
                              />
                              {selEl.filled && (
                                <div className={styles.subsection}>
                                  <span className={styles.subLabel}>Fill Color</span>
                                  <ColorPalette
                                    currentColor={selEl.fillColor || selEl.color}
                                    onColorSelect={(c) => store.updateFreeDrawElement(selEl.id, { fillColor: c })}
                                    keyPrefix="fde-fill"
                                  />
                                </div>
                              )}
                            </>
                          )}
                          <button
                            className={styles.resetBtn}
                            onClick={() => {
                              store.removeFreeDrawElement(selEl.id);
                              store.setSelectedFreeDrawElement(null);
                            }}
                            style={{ marginTop: 8 }}
                          >
                            Delete Element
                          </button>
                        </>
                      );
                    })()}

                    {/* Drawing tool controls */}
                    {store.freeDrawTool !== 'select' && (
                      <>
                        <RangeSlider
                          label="Stroke Width"
                          value={store.freeDrawStrokeWidth}
                          min={1}
                          max={12}
                          step={1}
                          unit="px"
                          onChange={store.setFreeDrawStrokeWidth}
                        />
                        {(store.freeDrawTool === 'rect' || store.freeDrawTool === 'circle' || store.freeDrawTool === 'triangle') && (
                          <ToggleSwitch
                            checked={store.freeDrawFilled}
                            onChange={() => store.toggleFreeDrawFilled()}
                            label="Filled"
                          />
                        )}
                        <div className={styles.subsection}>
                          <span className={styles.subLabel}>Stroke Color</span>
                          <ColorPalette currentColor={store.freeDrawColor} onColorSelect={store.setFreeDrawColor} keyPrefix="fdc" />
                        </div>
                        {(store.freeDrawTool === 'rect' || store.freeDrawTool === 'circle' || store.freeDrawTool === 'triangle') && store.freeDrawFilled && (
                          <div className={styles.subsection}>
                            <span className={styles.subLabel}>Fill Color</span>
                            <ColorPalette currentColor={store.freeDrawFillColor} onColorSelect={store.setFreeDrawFillColor} keyPrefix="fdc-fill" />
                          </div>
                        )}
                      </>
                    )}
                    <button
                      className={styles.resetBtn}
                      onClick={() => store.clearAllFreeDrawElements()}
                      style={{ marginTop: 8 }}
                    >
                      Clear All Drawings
                    </button>
                  </>
                )}

                {/* Standard chart controls — hidden for freedraw and none */}
                {config.graphType !== 'freedraw' && config.graphType !== 'none' && (
                  <>
                    <div className={styles.fieldGroup}>
                      <label className={styles.subLabel}>Title</label>
                      <input
                        className={styles.textInput}
                        value={config.graphTitle}
                        onChange={(e) => store.setGraphTitle(e.target.value)}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.subLabel}>Categories</label>
                      <input
                        className={styles.textInput}
                        value={config.graphCategories.join(', ')}
                        onChange={(e) => handleCategoriesChange(e.target.value)}
                        placeholder="A, B, C, D"
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <label className={styles.subLabel}>Values</label>
                      <input
                        className={styles.textInput}
                        value={config.graphValues.join(', ')}
                        onChange={(e) => handleValuesChange(e.target.value)}
                        placeholder="10, 20, 30, 40"
                      />
                    </div>

                    {/* Line chart specific settings */}
                    {config.graphType === 'line' && (
                      <>
                        <RangeSlider
                          label="Points"
                          value={config.graphCategories.length}
                          min={2}
                          max={20}
                          step={1}
                          onChange={(v) => store.setGraphPointCount(v)}
                        />
                        <RangeSlider
                          label="Line Stroke"
                          value={config.graphLineStroke}
                          min={0.5}
                          max={8}
                          step={0.5}
                          unit="px"
                          onChange={store.setGraphLineStroke}
                        />
                        <div className={styles.textControls}>
                          <button
                            className={`${styles.styleBtn} ${interactiveChartMode ? styles.active : ''}`}
                            onClick={() => store.setInteractiveChartMode(!interactiveChartMode)}
                            title="Interactive — drag data points on the chart to change values"
                            style={{ width: 'auto', padding: '0 10px' }}
                          >
                            Interactive
                          </button>
                        </div>
                        {interactiveChartMode && (
                          <span className={styles.typeHint}>Drag data points on the chart to change values</span>
                        )}
                        <RangeSlider
                          label="Marker Size"
                          value={config.graphMarkerSize}
                          min={2}
                          max={20}
                          step={1}
                          unit="px"
                          onChange={store.setGraphMarkerSize}
                        />
                        <div className={styles.subsection}>
                          <span className={styles.subLabel}>Shape</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            {(['circle', 'square', 'triangle'] as MarkerShape[]).map((shape) => {
                              const allMatch = config.graphSeries.every((sr) => sr.marker === shape);
                              return (
                                <button
                                  key={shape}
                                  className={`${styles.styleBtn} ${allMatch ? styles.active : ''}`}
                                  onClick={() => store.setAllGraphSeriesMarker(shape)}
                                  title={shape}
                                  style={{ width: 28, height: 28, padding: 0 }}
                                >
                                  <svg viewBox="0 0 20 20" width={14} height={14} fill="currentColor">
                                    {shape === 'circle' && <circle cx={10} cy={10} r={7} />}
                                    {shape === 'square' && <rect x={3} y={3} width={14} height={14} rx={1} />}
                                    {shape === 'triangle' && <polygon points="10,3 3,17 17,17" />}
                                  </svg>
                                </button>
                              );
                            })}
                            {(() => {
                              const allFilled = config.graphSeries.every((sr) => sr.filled);
                              return (
                                <button
                                  className={`${styles.styleBtn} ${allFilled ? '' : styles.active}`}
                                  onClick={() => store.setAllGraphSeriesFilled(!allFilled)}
                                  title={allFilled ? 'Switch all to outline' : 'Switch all to filled'}
                                  style={{ width: 'auto', padding: '0 8px', fontSize: 10, marginLeft: 4 }}
                                >
                                  {allFilled ? 'Outline' : 'Fill'}
                                </button>
                              );
                            })()}
                          </div>
                        </div>
                        {config.graphSeries.map((sr, i) => (
                          <div key={`sr-${i}`} className={styles.subsection}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <button
                                className={`${styles.styleBtn} ${sr.visible ? styles.active : ''}`}
                                onClick={() => store.toggleGraphSeriesVisible(i)}
                                title={sr.visible ? `Hide ${sr.label}` : `Show ${sr.label}`}
                                style={{ width: 20, height: 20, fontSize: 10, flexShrink: 0 }}
                              >
                                {sr.visible ? '✓' : ''}
                              </button>
                              <span className={styles.subLabel} style={{ margin: 0 }}>{sr.label} Color</span>
                            </div>
                            <ColorPalette currentColor={sr.color} onColorSelect={(color) => store.setGraphSeriesColor(i, color)} keyPrefix={`sc-${i}`} />
                          </div>
                        ))}
                      </>
                    )}

                    {/* Bar chart specific settings */}
                    {config.graphType === 'bar' && (
                      <>
                        <RangeSlider
                          label="Bars"
                          value={config.graphCategories.length}
                          min={2}
                          max={20}
                          step={1}
                          onChange={(v) => store.setGraphPointCount(v)}
                        />
                        <div className={styles.textControls}>
                          <button
                            className={`${styles.styleBtn} ${interactiveChartMode ? styles.active : ''}`}
                            onClick={() => store.setInteractiveChartMode(!interactiveChartMode)}
                            title="Interactive — drag bar tops to change values"
                            style={{ width: 'auto', padding: '0 10px' }}
                          >
                            Interactive
                          </button>
                        </div>
                        {interactiveChartMode && (
                          <span className={styles.typeHint}>Drag the top of any bar to scale its value</span>
                        )}
                        <RangeSlider
                          label="Bar Outline"
                          value={config.graphBarStrokeWidth}
                          min={0}
                          max={6}
                          step={0.5}
                          unit="px"
                          onChange={store.setGraphBarStrokeWidth}
                        />
                        {config.graphBarStrokeWidth > 0 && (
                          <div className={styles.subsection}>
                            <span className={styles.subLabel}>Outline Color</span>
                            <ColorPalette currentColor={config.graphBarStrokeColor} onColorSelect={store.setGraphBarStrokeColor} keyPrefix="bsc" />
                          </div>
                        )}
                        <div className={styles.subsection}>
                          <span className={styles.subLabel}>Bar Fill</span>
                          <ColorPalette currentColor={config.graphBarFillColor || CHART_FILLS[0]} onColorSelect={store.setGraphBarFillColor} keyPrefix="bfc" />
                        </div>
                      </>
                    )}

                    <div className={styles.toggles}>
                      <ToggleSwitch
                        checked={config.graphShowTitle}
                        onChange={() => store.toggleGraphTitle()}
                        label="Title"
                      />
                      <ToggleSwitch
                        checked={config.graphShowLegend}
                        onChange={() => store.toggleGraphLegend()}
                        label="Legend"
                      />
                      <ToggleSwitch
                        checked={config.graphShowGridLines}
                        onChange={() => store.toggleGraphGridLines()}
                        label="Grid Lines"
                      />
                      <ToggleSwitch
                        checked={config.graphShowSecondaryGridLines}
                        onChange={() => store.toggleGraphSecondaryGridLines()}
                        label="Secondary Grid Lines"
                        disabled={!config.graphShowGridLines}
                      />
                    </div>
                    <div className={styles.toggles}>
                      <ToggleSwitch
                        checked={config.graphShowCategories}
                        onChange={() => store.toggleGraphCategories()}
                        label="Categories"
                      />
                      <ToggleSwitch
                        checked={config.graphShowYLabels}
                        onChange={() => store.toggleGraphYLabels()}
                        label="Y-Axis Labels"
                      />
                    </div>
                    {config.graphShowGridLines && (
                      <>
                        <RangeSlider
                          label="Grid Lines"
                          value={config.graphGridLineCount}
                          min={2}
                          max={15}
                          step={1}
                          onChange={store.setGraphGridLineCount}
                        />
                        {config.graphShowSecondaryGridLines && (
                          <RangeSlider
                            label="Secondary Lines"
                            value={config.graphSecondaryGridLineCount}
                            min={1}
                            max={15}
                            step={1}
                            onChange={store.setGraphSecondaryGridLineCount}
                          />
                        )}
                        <RangeSlider
                          label="Grid Stroke"
                          value={config.graphGridLineStroke}
                          min={0.5}
                          max={5}
                          step={0.5}
                          unit="px"
                          onChange={store.setGraphGridLineStroke}
                        />
                        <div className={styles.subsection}>
                          <span className={styles.subLabel}>Grid Color</span>
                          <ColorPalette currentColor={config.graphGridLineColor} onColorSelect={store.setGraphGridLineColor} keyPrefix="glc" />
                        </div>
                      </>
                    )}
                    {config.graphType !== 'bar' && (
                      <>
                        <RangeSlider
                          label="Base Line Stroke"
                          value={config.graphBaseLineStroke}
                          min={0}
                          max={5}
                          step={0.5}
                          unit="px"
                          onChange={store.setGraphBaseLineStroke}
                        />
                        <div className={styles.subsection}>
                          <span className={styles.subLabel}>Base Line Color</span>
                          <ColorPalette currentColor={config.graphBaseLineColor} onColorSelect={store.setGraphBaseLineColor} keyPrefix="blc" />
                        </div>
                        <RangeSlider
                          label="Bottom Line Stroke"
                          value={config.graphBottomLineStroke}
                          min={0}
                          max={5}
                          step={0.5}
                          unit="px"
                          onChange={store.setGraphBottomLineStroke}
                        />
                        <div className={styles.subsection}>
                          <span className={styles.subLabel}>Bottom Line Color</span>
                          <ColorPalette currentColor={config.graphBottomLineColor} onColorSelect={store.setGraphBottomLineColor} keyPrefix="btlc" />
                        </div>
                      </>
                    )}
                    <RangeSlider
                      label="Category Size"
                      value={config.graphCategorySize}
                      min={6}
                      max={24}
                      step={1}
                      unit="px"
                      onChange={store.setGraphCategorySize}
                    />
                    <RangeSlider
                      label="Value Size"
                      value={config.graphValueSize}
                      min={6}
                      max={24}
                      step={1}
                      unit="px"
                      onChange={store.setGraphValueSize}
                    />
                    <div className={styles.textControls}>
                      <button
                        className={`${styles.styleBtn} ${config.graphValueBold ? styles.active : ''}`}
                        onClick={() => store.toggleGraphValueBold()}
                      >
                        B
                      </button>
                      <button
                        className={`${styles.styleBtn} ${config.graphValueItalic ? styles.active : ''}`}
                        onClick={() => store.toggleGraphValueItalic()}
                        style={{ fontStyle: 'italic' }}
                      >
                        I
                      </button>
                    </div>
                    <div className={styles.subsection}>
                      <span className={styles.subLabel}>Value Color</span>
                      <ColorPalette currentColor={config.graphValueColor} onColorSelect={store.setGraphValueColor} keyPrefix="vc" />
                    </div>
                  </>
                )}
              </>
            )}
          </CollapsibleSection>

          {/* ═══ TYPOGRAPHY ═══ */}
          <CollapsibleSection title="Typography">
            <RangeSlider
              label="Size"
              value={config.typography.fontSize}
              min={8}
              max={300}
              unit="px"
              onChange={(v) => store.setTypography({ fontSize: v })}
            />
            <div className={styles.subsection}>
              <span className={styles.subLabel}>Color</span>
              <ColorPalette currentColor={config.typography.fontColor} onColorSelect={(c) => store.setTypography({ fontColor: c })} keyPrefix="tc" />
            </div>
            <div className={styles.textControls}>
              <button
                className={`${styles.styleBtn} ${config.typography.bold ? styles.active : ''}`}
                onClick={() => store.setTypography({ bold: !config.typography.bold })}
              >
                B
              </button>
              <button
                className={`${styles.styleBtn} ${config.typography.italic ? styles.active : ''}`}
                onClick={() => store.setTypography({ italic: !config.typography.italic })}
                style={{ fontStyle: 'italic' }}
              >
                I
              </button>
              <button
                className={`${styles.styleBtn} ${typingMode ? styles.active : ''}`}
                onClick={() => store.setTypingMode(!typingMode)}
                title="Type tool – click a cell on canvas to type"
              >
                T
              </button>
              <button
                className={`${styles.styleBtn} ${textBoxMode ? styles.active : ''}`}
                onClick={() => store.setTextBoxMode(!textBoxMode)}
                title="Text Box — draw a box on the canvas to add text"
                style={{ width: 'auto', padding: '0 10px' }}
              >
                Text Box
              </button>
            </div>
            {typingMode && (
              <span className={styles.typeHint}>Click a cell on the canvas to type</span>
            )}
            {textBoxMode && (
              <span className={styles.typeHint}>Draw a box on the canvas to add text</span>
            )}
            <div className={styles.alignBtnRow}>
              <button
                className={`${styles.styleBtn} ${config.typography.textAlign === 'left' ? styles.active : ''}`}
                onClick={() => store.setTypography({ textAlign: 'left' })}
                title="Align left"
              >
                ≡
              </button>
              <button
                className={`${styles.styleBtn} ${config.typography.textAlign === 'center' ? styles.active : ''}`}
                onClick={() => store.setTypography({ textAlign: 'center' })}
                title="Align center"
              >
                ≡
              </button>
              <button
                className={`${styles.styleBtn} ${config.typography.textAlign === 'right' ? styles.active : ''}`}
                onClick={() => store.setTypography({ textAlign: 'right' })}
                title="Align right"
              >
                ≡
              </button>
            </div>
            <Dropdown
              label="Typeface"
              value={config.typography.fontFamily}
              options={TYPEFACE_OPTIONS}
              onChange={(v) => store.setTypography({ fontFamily: v as BuilderFontFamily })}
            />
          </CollapsibleSection>

          {/* ═══ PRESETS ═══ */}
          <CollapsibleSection title="Presets" defaultOpen={false}>
            <PresetSection />
          </CollapsibleSection>
    </div>
  );
};
