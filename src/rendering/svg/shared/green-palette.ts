/** SVG-specific palette helpers for inline attributes */
import { GREEN, SEMANTIC, CHART_FILLS } from '@tokens/colors.ts';

export { GREEN, SEMANTIC, CHART_FILLS };

export function getChartColor(index: number): string {
  return CHART_FILLS[index % CHART_FILLS.length];
}
