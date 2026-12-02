/**
 * TrueNest 10.0 — Design Tokens
 * Minimal Living Design System
 * 
 * Palette Distribution:
 * - 75% White & Warm Neutrals (#FFFFFF, #F8F7F3, #F4F5F1)
 * - 15% Forest Green & Soft Sage (#345348, #DCE7DC)
 * - 10% Supporting Neutrals (#252B28, #858C87, #E9EBE6, #D9CBB8)
 */

export const colors = {
  // Core Approved Palette
  pureWhite: '#FFFFFF',
  warmIvory: '#F8F7F3',
  softBg: '#F4F5F1',
  softSage: '#DCE7DC',
  forest: '#345348',
  deepForest: '#243B35',
  primaryText: '#252B28',
  secondaryText: '#858C87',
  subtleBorder: '#E9EBE6',
  champagne: '#D9CBB8',

  // Backward compatibility aliases
  midnight: '#252B28',
  forestGreen: '#345348',
  sage: '#345348',
  mutedSage: '#858C87',
  pearl: '#FFFFFF',
  clay: '#BD8062',
  terracotta: '#BD8062',

  // Clean Surface Transparencies & Borders
  surfaces: {
    card: '#FFFFFF',
    cardMuted: '#F4F5F1',
    borderSubtle: '#E9EBE6',
    borderElevated: 'rgba(0, 0, 0, 0.08)',
    badgeSage: '#DCE7DC',
    badgeNeutral: '#F4F5F1',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: "'Inter', system-ui, -apple-system, sans-serif",
    display: "'Manrope', 'Inter', system-ui, sans-serif",
  },
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],      // 12px
    sm: ['0.8125rem', { lineHeight: '1.25rem' }], // 13px
    base: ['0.875rem', { lineHeight: '1.375rem' }],// 14px
    md: ['1rem', { lineHeight: '1.5rem' }],       // 16px
    lg: ['1.1875rem', { lineHeight: '1.625rem' }],// 19px
    xl: ['1.375rem', { lineHeight: '1.75rem' }],  // 22px
    '2xl': ['1.625rem', { lineHeight: '2rem' }],  // 26px
    '3xl': ['2rem', { lineHeight: '2.375rem' }],  // 32px
    '4xl': ['2.5rem', { lineHeight: '2.75rem' }], // 40px
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
} as const;

export const radii = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  full: '9999px',
} as const;

export const shadows = {
  minimalXs: '0 1px 2px rgba(0, 0, 0, 0.04)',
  minimalSm: '0 1px 3px rgba(0, 0, 0, 0.05), 0 2px 6px rgba(0, 0, 0, 0.02)',
  minimalMd: '0 4px 16px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.02)',
  minimalLg: '0 12px 32px rgba(0, 0, 0, 0.07), 0 4px 12px rgba(0, 0, 0, 0.03)',
  minimalHover: '0 8px 24px rgba(0, 0, 0, 0.06)',
  glowForest: '0 4px 16px rgba(52, 83, 72, 0.20)',
} as const;

export const spacing = {
  containerMax: '1440px',
  gutterX: '1.5rem',
  gutterLg: '3rem',
} as const;

export default {
  colors,
  typography,
  radii,
  shadows,
  spacing,
};
