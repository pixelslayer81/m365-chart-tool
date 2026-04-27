import type { FC } from 'react';
import { SEMANTIC } from '@tokens/colors.ts';

/** Shared SVG defs: filters, gradients, clip paths */
export const SvgDefs: FC = () => (
  <defs>
    {/* Drop shadow for cards */}
    <filter id="shadow-sm" x="-4%" y="-4%" width="108%" height="108%">
      <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#000" floodOpacity="0.1" />
    </filter>
    <filter id="shadow-md" x="-4%" y="-4%" width="108%" height="108%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#000" floodOpacity="0.12" />
    </filter>
    {/* Green gradient for header */}
    <linearGradient id="headerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stopColor={SEMANTIC.headerBg} />
      <stop offset="100%" stopColor="#2E7D32" />
    </linearGradient>
  </defs>
);
