export const colors = {
  primary: '#00BCD4',
  white: '#FFFFFF',
  gray100: '#F5F7F9',
  gray200: '#E6EAED',
  gray300: '#C8D0D6',
  gray400: '#9BA7AF',
  gray500: '#5F6C76',
  black: '#0B0F12',
};

export const typography = {
  heading: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    color: colors.black,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
    color: colors.gray500,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
    color: colors.gray400,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
};

export const theme = {
  colors,
  typography,
  spacing,
  radius,
};

export type Theme = typeof theme;
