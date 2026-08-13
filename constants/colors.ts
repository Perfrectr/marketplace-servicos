export const colors = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#DBEAFE',

  secondary: '#0F172A',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  card: '#FFFFFF',

  text: '#0F172A',
  textSecondary: '#64748B',
  textLight: '#94A3B8',

  border: '#E2E8F0',

  success: '#16A34A',
  successLight: '#DCFCE7',

  warning: '#F59E0B',
  warningLight: '#FEF3C7',

  error: '#DC2626',
  errorLight: '#FEE2E2',

  info: '#0284C7',
  infoLight: '#E0F2FE',

  white: '#FFFFFF',
  black: '#000000',

  transparent: 'transparent',
} as const;

export type Colors = typeof colors;
