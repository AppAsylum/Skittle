import { TextStyle } from 'react-native';

// Skittle's original palette: green on white.
export const COLORS = {
  primary: '#00C26F',
  primaryDark: '#00AC62',
  primarySoft: '#E6F9F1',
  bg: '#FFFFFF',
  surface: '#F7F8F8',
  surfaceRaised: '#EEF0EF',
  border: '#E3E3E3',
  dark: '#3E3E3E',
  text: '#494949',
  textLight: '#7C7C7C',
  textDark: '#1D1D1D',
  rose: '#EF4444',
  roseLight: '#F87171',
  white: '#FFFFFF',
};

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 40,
};

export const RADIUS = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  pill: 999,
};

const t = (s: TextStyle) => s;
export const TYPE = {
  display: t({
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textDark,
    letterSpacing: -0.5,
  }),
  title: t({ fontSize: 26, fontWeight: '700', color: COLORS.textDark }),
  heading: t({ fontSize: 18, fontWeight: '700', color: COLORS.textDark }),
  body: t({ fontSize: 15, color: COLORS.text, lineHeight: 22 }),
  label: t({ fontSize: 13, fontWeight: '600', color: COLORS.textLight }),
  small: t({ fontSize: 12, color: COLORS.textLight }),
};

export const SHADOW = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  glow: {
    shadowColor: COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
};
