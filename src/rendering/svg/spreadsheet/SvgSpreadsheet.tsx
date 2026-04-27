import { type FC, useMemo } from 'react';
import type { Cell, ColumnDef, RowDef } from '@data/models/spreadsheet.types.ts';
import { CELL_DEFAULTS, BORDER } from '@tokens/spacing.ts';
import { SEMANTIC } from '@tokens/colors.ts';
import { SvgCell } from './SvgCell.tsx';
import { SvgHeaderCell } from './SvgHeaderCell.tsx';
import { SvgDashedBorder } from './SvgDashedBorder.tsx';
import { SvgSelectionIndicator } from './SvgSelectionIndicator.tsx';
import { SvgFilterIcon } from './SvgFilterIcon.tsx';
import { SvgFormulaBar } from './SvgFormulaBar.tsx';
import { SvgDefs } from '../shared/SvgDefs.tsx';
import { FONT_FAMILY, FONT_SIZE, FONT_WEIGHT } from '@tokens/typography.ts';

interface SvgSpreadsheetProps {
  cells: Record<string, Cell>;
  columns: ColumnDef[];
  rows: RowDef[];
  selectedCell?: string | null;
  showFormulas?: boolean;
  showFilters?: boolean;
  showGridLines?: boolean;
  title?: string;
  x?: number;
  y?: number;
  onCellClick?: (cellId: string) => void;
}

export const SvgSpreadsheet: FC<SvgSpreadsheetProps> = ({
  cells,
  columns,
  rows,
  selectedCell = null,
  showFormulas = false,
  showFilters = true,
  showGridLines = true,
  title,
  x = 0,
  y = 0,
  onCellClick,
}) => {
  const rowNumWidth = CELL_DEFAULTS.rowNumberWidth;
  const headerHeight = CELL_DEFAULTS.headerHeight;

  // Compute total dimensions
  const totalWidth = useMemo(
    () => rowNumWidth + columns.reduce((sum, c) => sum + c.width, 0),
    [columns, rowNumWidth]
  );
  const totalHeight = useMemo(
    () => headerHeight + rows.reduce((sum, r) => sum + r.height, 0),
    [rows, headerHeight]
  );

  // Column x-offsets
  const colOffsets = useMemo(() => {
    const offsets: number[] = [rowNumWidth];
    for (let i = 1; i < columns.length; i++) {
      offsets.push(offsets[i - 1] + columns[i - 1].width);
    }
    return offsets;
  }, [columns, rowNumWidth]);

  // Row y-offsets
  const rowOffsets = useMemo(() => {
    const offsets: number[] = [headerHeight];
    for (let i = 1; i < rows.length; i++) {
      offsets.push(offsets[i - 1] + rows[i - 1].height);
    }
    return offsets;
  }, [rows, headerHeight]);

  // Formula bar content
  const selectedCellData = selectedCell ? cells[selectedCell] : null;
  const formulaText = selectedCellData
    ? selectedCellData.formula || String(selectedCellData.rawValue)
    : '';

  // Title offset
  const titleHeight = title ? 32 : 0;
  const formulaBarHeight = 26;
  const gridStartY = titleHeight + formulaBarHeight + 4;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <SvgDefs />

      {/* Title */}
      {title && (
        <text
          x={4}
          y={16}
          fontSize={FONT_SIZE.lg}
          fontWeight={FONT_WEIGHT.semibold}
          fontFamily={FONT_FAMILY.primary}
          fill={SEMANTIC.selectionIndicator}
        >
          {title}
        </text>
      )}

      {/* Formula bar */}
      <SvgFormulaBar
        x={0}
        y={titleHeight}
        width={totalWidth}
        cellId={selectedCell}
        formula={formulaText}
      />

      {/* Grid group */}
      <g transform={`translate(0, ${gridStartY})`}>
        {/* Background */}
        <rect
          x={0}
          y={0}
          width={totalWidth}
          height={totalHeight}
          fill={SEMANTIC.cellBg}
        />

        {/* Column headers */}
        {columns.map((col, i) => (
          <g key={`colh-${col.label}`}>
            <SvgHeaderCell
              x={colOffsets[i]}
              y={0}
              width={col.width}
              height={headerHeight}
              label={col.label}
              isColumnHeader
            />
            {showFilters && col.hasFilter && (
              <SvgFilterIcon
                x={colOffsets[i] + col.width - 12}
                y={headerHeight / 2}
              />
            )}
          </g>
        ))}

        {/* Row number header corner */}
        <rect
          x={0}
          y={0}
          width={rowNumWidth}
          height={headerHeight}
          fill={SEMANTIC.headerBg}
        />

        {/* Row numbers */}
        {rows.map((row, i) => (
          <SvgHeaderCell
            key={`rowh-${i}`}
            x={0}
            y={rowOffsets[i]}
            width={rowNumWidth}
            height={row.height}
            label={String(i + 1)}
            isColumnHeader={false}
          />
        ))}

        {/* Grid lines */}
        {showGridLines && (
          <g opacity={0.5}>
            {/* Horizontal lines */}
            {rows.map((_, i) => (
              <line
                key={`hline-${i}`}
                x1={rowNumWidth}
                y1={rowOffsets[i]}
                x2={totalWidth}
                y2={rowOffsets[i]}
                stroke={SEMANTIC.cellBorder}
                strokeWidth={0.5}
              />
            ))}
            {/* Bottom line */}
            <line
              x1={rowNumWidth}
              y1={rowOffsets[rows.length - 1] + rows[rows.length - 1].height}
              x2={totalWidth}
              y2={rowOffsets[rows.length - 1] + rows[rows.length - 1].height}
              stroke={SEMANTIC.cellBorder}
              strokeWidth={0.5}
            />
            {/* Vertical lines */}
            {columns.map((_, i) => (
              <line
                key={`vline-${i}`}
                x1={colOffsets[i]}
                y1={headerHeight}
                x2={colOffsets[i]}
                y2={totalHeight}
                stroke={SEMANTIC.cellBorder}
                strokeWidth={0.5}
              />
            ))}
            {/* Right edge */}
            <line
              x1={totalWidth}
              y1={headerHeight}
              x2={totalWidth}
              y2={totalHeight}
              stroke={SEMANTIC.cellBorder}
              strokeWidth={0.5}
            />
          </g>
        )}

        {/* Data cells */}
        {rows.map((row, ri) =>
          columns.map((col, ci) => {
            const id = `${col.label}${ri + 1}`;
            const cell = cells[id];
            if (!cell) return null;
            return (
              <SvgCell
                key={id}
                cell={cell}
                x={colOffsets[ci]}
                y={rowOffsets[ri]}
                width={col.width}
                height={row.height}
                isSelected={selectedCell === id}
                showFormula={showFormulas}
                onClick={onCellClick}
              />
            );
          })
        )}

        {/* Selection indicator triangle */}
        {selectedCell && cells[selectedCell] && (() => {
          const cell = cells[selectedCell];
          const ci = columns.findIndex((c) => c.label === selectedCell.replace(/\d+/g, ''));
          const ri = cell.row;
          if (ci < 0 || ri < 0) return null;
          const cx = colOffsets[ci] + columns[ci].width;
          const cy = rowOffsets[ri] + rows[ri].height;
          return <SvgSelectionIndicator x={cx} y={cy} />;
        })()}

        {/* Dashed green border around entire grid */}
        <SvgDashedBorder
          x={-3}
          y={-3}
          width={totalWidth + 6}
          height={totalHeight + 6}
        />
      </g>
    </g>
  );
};
