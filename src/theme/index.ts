// src/theme/index.ts

export const Colors = {
  bg: '#0a0a0f',
  surface: '#16161f',
  surface2: '#1e1e2a',
  border: '#2a2a38',
  text: '#f0f0f0',
  muted: '#888898',
  accent: '#a78bfa',
  accent2: '#f472b6',
  green: '#34d399',
  red: '#f87171',
  amber: '#fbbf24',
  blue: '#60a5fa',

  // semantic
  income: '#34d399',
  expense: '#f87171',
  savings: '#fbbf24',
  balance: '#a78bfa',

  // category colors
  needs: '#34d399',
  wants: '#fbbf24',
  waste: '#f87171',
};

export const Fonts = {
  regular: { fontWeight: '400' as const },
  medium: { fontWeight: '500' as const },
  semibold: { fontWeight: '600' as const },
  bold: { fontWeight: '700' as const },
  extrabold: { fontWeight: '800' as const },
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const Shadow = {
  sm: {
    shadowColor: '#a78bfa',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  glow: {
    shadowColor: '#a78bfa',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
};
