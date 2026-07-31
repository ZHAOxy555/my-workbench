/**
 * 字体层级定义
 * 标题 18sp / 正文 15sp / 辅助 12sp
 */

export const typography = {
  // 标题层级
  h1: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 18, fontWeight: '600' },  // 标题 18sp
  title: { fontSize: 18, fontWeight: '600' },

  // 正文层级
  body: { fontSize: 15, fontWeight: '400' },  // 正文 15sp
  bodyStrong: { fontSize: 15, fontWeight: '600' },
  bodyLarge: { fontSize: 17, fontWeight: '400' },

  // 辅助层级
  caption: { fontSize: 12, fontWeight: '400' },  // 辅助 12sp
  captionStrong: { fontSize: 12, fontWeight: '600' },
  micro: { fontSize: 10, fontWeight: '400' },

  // 特殊
  button: { fontSize: 15, fontWeight: '600' },
  tabLabel: { fontSize: 11, fontWeight: '500' },
  timer: { fontSize: 56, fontWeight: '200' },
  timerLarge: { fontSize: 72, fontWeight: '200' },
};

// 间距系统
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// 圆角
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

// 动画时长
export const durations = {
  fast: 150,
  normal: 300,
  slow: 500,
  slower: 800,
};

// 缓动函数
export const easings = {
  spring: { damping: 15, stiffness: 150 },
  smooth: { duration: 300, easing: 'ease-in-out' },
  bounce: { damping: 8, stiffness: 200 },
};
