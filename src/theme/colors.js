/**
 * 颜色定义 - 深色/浅色主题配色方案
 * 主色调：深邃暗黑 (#1A1A1E) + 行测蓝 (#4FACFE)
 * 正确率色：绿 (#4CAF50) / 黄 (#FFC107) / 红 (#F44336)
 */

// 深色主题（默认）
export const darkColors = {
  mode: 'dark',
  // 背景层级
  background: '#1A1A1E',
  surface: '#252529',
  surfaceElevated: '#2D2D33',
  card: '#1F1F24',
  cardHover: '#2A2A30',

  // 文字层级
  text: '#FFFFFF',
  textSecondary: '#A0A0A8',
  textTertiary: '#6B6B72',

  // 强调色
  accent: '#4FACFE',
  accentDark: '#3A8FDB',
  accentLight: 'rgba(79, 172, 254, 0.15)',
  accentGradient: ['#4FACFE', '#00C6FB'],

  // 功能色
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  info: '#60A5FA',

  // 正确率专用色
  accuracyHigh: '#4CAF50',
  accuracyMedium: '#FFC107',
  accuracyLow: '#F44336',

  // 边框与分割
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.15)',
  divider: 'rgba(255, 255, 255, 0.06)',

  // 底部导航
  tabBar: '#1A1A1E',
  tabBarActive: '#4FACFE',
  tabBarInactive: '#6B6B72',

  // 遮罩
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: 'rgba(0, 0, 0, 0.4)',

  // 图表
  chartGrid: 'rgba(255, 255, 255, 0.06)',
  chartAxis: 'rgba(255, 255, 255, 0.15)',
  chartTrack: 'rgba(255, 255, 255, 0.08)',
};

// 浅色主题
export const lightColors = {
  mode: 'light',
  background: '#F5F5F7',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  card: '#FFFFFF',
  cardHover: '#F0F0F4',

  text: '#1A1A1E',
  textSecondary: '#6B6B72',
  textTertiary: '#A0A0A8',

  accent: '#4FACFE',
  accentDark: '#3A8FDB',
  accentLight: 'rgba(79, 172, 254, 0.1)',
  accentGradient: ['#4FACFE', '#00C6FB'],

  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',

  accuracyHigh: '#4CAF50',
  accuracyMedium: '#FFC107',
  accuracyLow: '#F44336',

  border: 'rgba(0, 0, 0, 0.08)',
  borderStrong: 'rgba(0, 0, 0, 0.15)',
  divider: 'rgba(0, 0, 0, 0.06)',

  tabBar: '#FFFFFF',
  tabBarActive: '#4FACFE',
  tabBarInactive: '#A0A0A8',

  overlay: 'rgba(0, 0, 0, 0.4)',
  shadow: 'rgba(0, 0, 0, 0.1)',

  chartGrid: 'rgba(0, 0, 0, 0.05)',
  chartAxis: 'rgba(0, 0, 0, 0.15)',
  chartTrack: 'rgba(0, 0, 0, 0.06)',
};
