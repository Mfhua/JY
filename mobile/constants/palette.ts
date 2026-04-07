import { Theme } from '@react-navigation/native';

/** 统一维护前端原型的颜色系统，方便后续与品牌视觉或接口状态对齐。 */
export const palette = {
  background: '#0b1220',
  backgroundAlt: '#111b2c',
  card: '#162131',
  cardStrong: '#18253a',
  border: 'rgba(255,255,255,0.08)',
  textPrimary: '#f7fafc',
  textSecondary: '#d2dae7',
  textMuted: '#93a0b8',
  accent: '#ff745c',
  accentStrong: '#ff8d79',
  cyan: '#33c4ff',
  mint: '#3ad29f',
  gold: '#ffbf5b',
  plum: '#8c7bff',
} as const;

/** 导航主题与页面主题保持一致，避免系统默认浅色样式打断沉浸感。 */
export const navigationTheme: Theme = {
  dark: true,
  colors: {
    primary: palette.accent,
    background: palette.background,
    card: palette.card,
    text: palette.textPrimary,
    border: palette.border,
    notification: palette.accent,
  },
  fonts: {
    regular: {
      fontFamily: 'System',
      fontWeight: '400',
    },
    medium: {
      fontFamily: 'System',
      fontWeight: '500',
    },
    bold: {
      fontFamily: 'System',
      fontWeight: '700',
    },
    heavy: {
      fontFamily: 'System',
      fontWeight: '800',
    },
  },
};
