import type { Cell, ColumnDef, RowDef } from '@data/models/spreadsheet.types.ts';

const headerStyle = {
  bold: true,
  textColor: '#FFFFFF',
  bgColor: '#388E3C',
  horizontalAlign: 'center' as const,
};

const labelStyle = {
  bold: true,
  textColor: '#1B5E20',
};

const currencyStyle = {
  horizontalAlign: 'right' as const,
  numberFormat: '$#,##0',
};

const totalStyle = {
  bold: true,
  horizontalAlign: 'right' as const,
  numberFormat: '$#,##0',
  bgColor: '#E8F5E9',
};

const totalLabelStyle = {
  bold: true,
  textColor: '#1B5E20',
  bgColor: '#E8F5E9',
};

export const sampleCells: Record<string, Cell> = {
  // Headers
  A1: { id: 'A1', row: 0, col: 0, rawValue: 'Region', computedValue: 'Region', style: headerStyle, isHeader: true },
  B1: { id: 'B1', row: 0, col: 1, rawValue: 'Q1', computedValue: 'Q1', style: headerStyle, isHeader: true },
  C1: { id: 'C1', row: 0, col: 2, rawValue: 'Q2', computedValue: 'Q2', style: headerStyle, isHeader: true },
  D1: { id: 'D1', row: 0, col: 3, rawValue: 'Q3', computedValue: 'Q3', style: headerStyle, isHeader: true },
  E1: { id: 'E1', row: 0, col: 4, rawValue: 'Q4', computedValue: 'Q4', style: headerStyle, isHeader: true },
  F1: { id: 'F1', row: 0, col: 5, rawValue: 'Total', computedValue: 'Total', style: headerStyle, isHeader: true },

  // Row 2 - North
  A2: { id: 'A2', row: 1, col: 0, rawValue: 'North', computedValue: 'North', style: labelStyle },
  B2: { id: 'B2', row: 1, col: 1, rawValue: '45000', computedValue: 45000, style: currencyStyle },
  C2: { id: 'C2', row: 1, col: 2, rawValue: '52000', computedValue: 52000, style: currencyStyle },
  D2: { id: 'D2', row: 1, col: 3, rawValue: '48000', computedValue: 48000, style: currencyStyle },
  E2: { id: 'E2', row: 1, col: 4, rawValue: '61000', computedValue: 61000, style: currencyStyle },
  F2: { id: 'F2', row: 1, col: 5, rawValue: '=SUM(B2:E2)', computedValue: 206000, formula: '=SUM(B2:E2)', style: totalStyle },

  // Row 3 - South
  A3: { id: 'A3', row: 2, col: 0, rawValue: 'South', computedValue: 'South', style: labelStyle },
  B3: { id: 'B3', row: 2, col: 1, rawValue: '38000', computedValue: 38000, style: currencyStyle },
  C3: { id: 'C3', row: 2, col: 2, rawValue: '41000', computedValue: 41000, style: currencyStyle },
  D3: { id: 'D3', row: 2, col: 3, rawValue: '39000', computedValue: 39000, style: currencyStyle },
  E3: { id: 'E3', row: 2, col: 4, rawValue: '44000', computedValue: 44000, style: currencyStyle },
  F3: { id: 'F3', row: 2, col: 5, rawValue: '=SUM(B3:E3)', computedValue: 162000, formula: '=SUM(B3:E3)', style: totalStyle },

  // Row 4 - East
  A4: { id: 'A4', row: 3, col: 0, rawValue: 'East', computedValue: 'East', style: labelStyle },
  B4: { id: 'B4', row: 3, col: 1, rawValue: '56000', computedValue: 56000, style: currencyStyle },
  C4: { id: 'C4', row: 3, col: 2, rawValue: '63000', computedValue: 63000, style: currencyStyle },
  D4: { id: 'D4', row: 3, col: 3, rawValue: '59000', computedValue: 59000, style: currencyStyle },
  E4: { id: 'E4', row: 3, col: 4, rawValue: '71000', computedValue: 71000, style: currencyStyle },
  F4: { id: 'F4', row: 3, col: 5, rawValue: '=SUM(B4:E4)', computedValue: 249000, formula: '=SUM(B4:E4)', style: totalStyle },

  // Row 5 - West
  A5: { id: 'A5', row: 4, col: 0, rawValue: 'West', computedValue: 'West', style: labelStyle },
  B5: { id: 'B5', row: 4, col: 1, rawValue: '42000', computedValue: 42000, style: currencyStyle },
  C5: { id: 'C5', row: 4, col: 2, rawValue: '47000', computedValue: 47000, style: currencyStyle },
  D5: { id: 'D5', row: 4, col: 3, rawValue: '51000', computedValue: 51000, style: currencyStyle },
  E5: { id: 'E5', row: 4, col: 4, rawValue: '55000', computedValue: 55000, style: currencyStyle },
  F5: { id: 'F5', row: 4, col: 5, rawValue: '=SUM(B5:E5)', computedValue: 195000, formula: '=SUM(B5:E5)', style: totalStyle },

  // Row 6 - Totals
  A6: { id: 'A6', row: 5, col: 0, rawValue: 'Total', computedValue: 'Total', style: totalLabelStyle },
  B6: { id: 'B6', row: 5, col: 1, rawValue: '=SUM(B2:B5)', computedValue: 181000, formula: '=SUM(B2:B5)', style: totalStyle },
  C6: { id: 'C6', row: 5, col: 2, rawValue: '=SUM(C2:C5)', computedValue: 203000, formula: '=SUM(C2:C5)', style: totalStyle },
  D6: { id: 'D6', row: 5, col: 3, rawValue: '=SUM(D2:D5)', computedValue: 197000, formula: '=SUM(D2:D5)', style: totalStyle },
  E6: { id: 'E6', row: 5, col: 4, rawValue: '=SUM(E2:E5)', computedValue: 231000, formula: '=SUM(E2:E5)', style: totalStyle },
  F6: { id: 'F6', row: 5, col: 5, rawValue: '=SUM(F2:F5)', computedValue: 812000, formula: '=SUM(F2:F5)', style: { ...totalStyle, bold: true, bgColor: '#C8E6C9' } },
};

export const sampleColumns: ColumnDef[] = [
  { index: 0, label: 'A', width: 90, hasFilter: true },
  { index: 1, label: 'B', width: 100, hasFilter: true },
  { index: 2, label: 'C', width: 100, hasFilter: true },
  { index: 3, label: 'D', width: 100, hasFilter: true },
  { index: 4, label: 'E', width: 100, hasFilter: true },
  { index: 5, label: 'F', width: 110, hasFilter: false },
];

export const sampleRows: RowDef[] = [
  { index: 0, height: 32 },
  { index: 1, height: 28 },
  { index: 2, height: 28 },
  { index: 3, height: 28 },
  { index: 4, height: 28 },
  { index: 5, height: 32 },
];
